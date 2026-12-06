/** @jest-environment node */

import { describeReport, runScheduledHealth, shouldPost, STATUS_REFRESH_MS } from "@/lib/cloudflare/healthCron";

const COMMIT = "b18b6532b4240080337ab0bb0429a32119ec124f";
const NOW = Date.parse("2026-12-07T03:00:00Z");
const READ_CHECKS = [
  { name: "feedback sheet", ok: true, detail: "read" },
  { name: "contact sheet", ok: true, detail: "read" },
  { name: "leaderboard scores", ok: true, detail: "read" },
];
const passing = { ok: true, commit: COMMIT, checks: READ_CHECKS };
const passingWrite = { ok: true, commit: COMMIT, checks: [...READ_CHECKS, { name: "sheet write", ok: true, detail: "wrote" }] };
const brokenKey = {
  ok: false,
  commit: COMMIT,
  checks: [
    { name: "feedback sheet", ok: false, detail: "Invalid Google service account key format" },
    { name: "contact sheet", ok: false, detail: "Invalid Google service account key format" },
    { name: "leaderboard scores", ok: true, detail: "read" },
  ],
};
const writeFails = { ok: false, commit: COMMIT, checks: [...READ_CHECKS, { name: "sheet write", ok: false, detail: "status 403" }] };

type Status = { context: string; state: string; description: string; updated_at: string };

function setup({ read = passing as object, write = passingWrite as object, existing = [] as Status[], listStatus = 200, postStatus = 201 } = {}) {
  const healthUrls: string[] = [];
  const app = {
    fetch: async (request: Request) => {
      healthUrls.push(request.url);
      expect(request.headers.get("authorization")).toBe("Bearer token");
      const body = request.url.endsWith("?write=1") ? write : read;
      return new Response(JSON.stringify(body), { status: (body as { ok?: boolean }).ok ? 200 : 503 });
    },
  };
  const posted: { context: string; state: string; description: string }[] = [];
  const fetchImpl = jest.fn(async (url: string | URL | Request, init?: RequestInit) => {
    if (init?.method === "POST") {
      posted.push(JSON.parse(String(init.body)));
      return new Response("{}", { status: postStatus });
    }
    expect(String(url)).toBe(`https://api.github.com/repos/owner/repo/commits/${COMMIT}/statuses?per_page=100`);
    return new Response(JSON.stringify(existing), { status: listStatus });
  });
  const run = (daily = false) =>
    runScheduledHealth({ app, fetchImpl, healthToken: "token", githubToken: "gh", repo: "owner/repo", daily, now: NOW });
  return { run, healthUrls, posted, fetchImpl };
}

const status = (context: string, state: string, description: string, ageMs = 0): Status => ({
  context,
  state,
  description,
  updated_at: new Date(NOW - ageMs).toISOString(),
});
const ALL_PASS = "All 3 core features pass";
const WRITE_PASS = "All 4 core features pass, sheet write included";

describe("runScheduledHealth", () => {
  it("on a newly live commit, posts the read result and runs the write probe once", async () => {
    const { run, healthUrls, posted } = setup();
    expect(await run()).toMatchObject({ ok: true, commit: COMMIT, healthy: true });
    expect(healthUrls).toEqual(["https://thememorychess.com/api/health", "https://thememorychess.com/api/health?write=1"]);
    expect(posted).toEqual([
      { context: "production-health", state: "success", description: ALL_PASS },
      { context: "production-health/write", state: "success", description: WRITE_PASS },
    ]);
  });

  it("posts nothing when the result is unchanged and recent, so the commit's 1,000-status limit lasts", async () => {
    const existing = [status("production-health", "success", ALL_PASS, 30 * 60_000), status("production-health/write", "success", WRITE_PASS, 3_600_000)];
    const { run, healthUrls, posted } = setup({ existing });
    expect(await run()).toMatchObject({ ok: true, posted: [], healthy: true });
    expect(healthUrls).toHaveLength(1);
    expect(posted).toEqual([]);
  });

  it("refreshes an unchanged result once it is 2 hours old", async () => {
    const existing = [status("production-health", "success", ALL_PASS, STATUS_REFRESH_MS), status("production-health/write", "success", WRITE_PASS)];
    const { run, posted } = setup({ existing });
    await run();
    expect(posted.map((p) => p.context)).toEqual(["production-health"]);
  });

  it("posts a failure at once, naming the broken features, as in the December 2026 outage", async () => {
    const existing = [status("production-health", "success", ALL_PASS, 60_000), status("production-health/write", "success", WRITE_PASS)];
    const { run, posted } = setup({ read: brokenKey, existing });
    expect(await run()).toMatchObject({ ok: true, healthy: false });
    expect(posted[0].state).toBe("failure");
    expect(posted[0].description).toContain("feedback sheet (Invalid Google service account key format)");
  });

  it("keeps a failed write probe in its own status, which later read passes do not overwrite", async () => {
    const first = setup({ write: writeFails });
    expect(await first.run(true)).toMatchObject({ healthy: false });
    expect(first.posted.find((p) => p.context === "production-health/write")?.state).toBe("failure");

    const later = setup({ existing: [status("production-health", "success", ALL_PASS, 60_000), status("production-health/write", "failure", "Failing: sheet write (status 403)", 600_000)] });
    await later.run();
    expect(later.healthUrls).toHaveLength(1);
    expect(later.posted).toEqual([]);
  });

  it("runs the write probe on the daily cron even when the commit already has a write result", async () => {
    const existing = [status("production-health", "success", ALL_PASS, 60_000), status("production-health/write", "success", WRITE_PASS, 86_000_000)];
    const { run, posted } = setup({ existing });
    await run(true);
    expect(posted.map((p) => p.context)).toEqual(["production-health/write"]);
  });

  it("reports missing tokens, a missing commit and GitHub refusals without posting", async () => {
    const { fetchImpl } = setup();
    const app = { fetch: async () => new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 }) };
    const base = { app, fetchImpl, repo: "owner/repo", daily: false };
    expect(await runScheduledHealth({ ...base, githubToken: "gh" })).toMatchObject({ ok: false, reason: expect.stringContaining("HEALTHCHECK_TOKEN") });
    expect(await runScheduledHealth({ ...base, healthToken: "token" })).toMatchObject({ ok: false, reason: expect.stringContaining("GITHUB_STATUS_TOKEN") });
    expect(await runScheduledHealth({ ...base, healthToken: "t", githubToken: "gh" })).toEqual({ ok: false, reason: "Health endpoint gave no build commit (HTTP 401)" });
    expect(fetchImpl).not.toHaveBeenCalled();

    expect(await setup({ listStatus: 403 }).run()).toEqual({ ok: false, reason: "GitHub refused to list statuses (HTTP 403)" });
    expect(await setup({ postStatus: 422 }).run()).toEqual({ ok: false, reason: "GitHub refused the production-health status (HTTP 422)" });
  });
});

describe("shouldPost", () => {
  const next = { context: "production-health", state: "success" as const, description: ALL_PASS };
  it("posts the first result, any change, and a 2-hour refresh", () => {
    expect(shouldPost(undefined, next, NOW)).toBe(true);
    expect(shouldPost(status("production-health", "failure", ALL_PASS), next, NOW)).toBe(true);
    expect(shouldPost(status("production-health", "success", "other"), next, NOW)).toBe(true);
    expect(shouldPost(status("production-health", "success", ALL_PASS, STATUS_REFRESH_MS - 1), next, NOW)).toBe(false);
    expect(shouldPost(status("production-health", "success", ALL_PASS, STATUS_REFRESH_MS), next, NOW)).toBe(true);
  });
});

describe("describeReport", () => {
  it("notes the sheet write and keeps within GitHub's limit", () => {
    expect(describeReport(passingWrite)).toBe(WRITE_PASS);
    const long = { checks: Array.from({ length: 6 }, (_, i) => ({ name: `feature ${i}`, ok: false, detail: "x".repeat(40) })) };
    expect(describeReport(long).length).toBe(140);
  });
});
