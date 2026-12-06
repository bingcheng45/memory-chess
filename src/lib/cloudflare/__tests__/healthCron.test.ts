/** @jest-environment node */

import { describeReport, runScheduledHealth } from "@/lib/cloudflare/healthCron";

const COMMIT = "b18b6532b4240080337ab0bb0429a32119ec124f";
const passing = {
  ok: true,
  commit: COMMIT,
  checks: [
    { name: "feedback sheet", ok: true, detail: "read" },
    { name: "contact sheet", ok: true, detail: "read" },
    { name: "leaderboard scores", ok: true, detail: "read" },
  ],
};
const broken = {
  ok: false,
  commit: COMMIT,
  checks: [
    { name: "feedback sheet", ok: false, detail: "Invalid Google service account key format" },
    { name: "contact sheet", ok: false, detail: "Invalid Google service account key format" },
    { name: "leaderboard scores", ok: true, detail: "read" },
  ],
};

function appAnswering(body: unknown, status = 200) {
  const requests: Request[] = [];
  return {
    requests,
    app: { fetch: async (request: Request) => (requests.push(request), new Response(JSON.stringify(body), { status })) },
  };
}

function github(status = 201) {
  return jest.fn(async (_url: string | URL | Request, _init?: RequestInit) => new Response("{}", { status }));
}

const base = { healthToken: "token", githubToken: "gh", repo: "owner/repo", write: false };

describe("runScheduledHealth", () => {
  it("posts a success status on the live commit when every feature passes", async () => {
    const { app, requests } = appAnswering(passing);
    const fetchImpl = github();
    const outcome = await runScheduledHealth({ ...base, app, fetchImpl });

    expect(outcome).toMatchObject({ posted: true, state: "success", commit: COMMIT });
    expect(requests[0].headers.get("authorization")).toBe("Bearer token");
    expect(requests[0].url).toBe("https://thememorychess.com/api/health");
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe(`https://api.github.com/repos/owner/repo/statuses/${COMMIT}`);
    expect(JSON.parse(String(init?.body))).toEqual({
      state: "success",
      context: "production-health",
      description: "All 3 core features pass",
    });
  });

  it("posts a failure naming the broken features, as in the December 2026 outage", async () => {
    const { app } = appAnswering(broken, 503);
    const fetchImpl = github();
    const outcome = await runScheduledHealth({ ...base, app, fetchImpl });

    expect(outcome).toMatchObject({ posted: true, state: "failure" });
    const body = JSON.parse(String(fetchImpl.mock.calls[0][1]?.body));
    expect(body.state).toBe("failure");
    expect(body.description).toContain("feedback sheet (Invalid Google service account key format)");
    expect(body.description.length).toBeLessThanOrEqual(140);
  });

  it("asks for the write probe only on the daily run", async () => {
    const { app, requests } = appAnswering(passing);
    await runScheduledHealth({ ...base, app, fetchImpl: github(), write: true });
    expect(requests[0].url).toBe("https://thememorychess.com/api/health?write=1");
  });

  it("posts nothing without both tokens or without a build commit", async () => {
    const { app } = appAnswering(passing);
    const fetchImpl = github();
    expect(await runScheduledHealth({ ...base, app, fetchImpl, healthToken: undefined })).toMatchObject({ posted: false });
    expect(await runScheduledHealth({ ...base, app, fetchImpl, githubToken: undefined })).toMatchObject({ posted: false });
    expect(await runScheduledHealth({ ...base, app: appAnswering({ error: "Unauthorized" }, 401).app, fetchImpl })).toEqual({
      posted: false,
      reason: "Health endpoint gave no build commit (HTTP 401)",
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("reports when GitHub refuses the status", async () => {
    const { app } = appAnswering(passing);
    expect(await runScheduledHealth({ ...base, app, fetchImpl: github(403) })).toEqual({
      posted: false,
      reason: "GitHub refused the commit status (HTTP 403)",
    });
  });
});

describe("describeReport", () => {
  it("notes the sheet write and keeps within GitHub's limit", () => {
    expect(describeReport({ checks: [...passing.checks, { name: "sheet write", ok: true, detail: "wrote" }] })).toBe(
      "All 4 core features pass, sheet write included",
    );
    const long = { checks: Array.from({ length: 6 }, (_, i) => ({ name: `feature ${i}`, ok: false, detail: "x".repeat(40) })) };
    expect(describeReport(long).length).toBe(140);
  });
});
