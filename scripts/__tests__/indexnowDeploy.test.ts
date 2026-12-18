/** @jest-environment node */

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { run } from "../indexnow-lib.mjs";
import { waitForDeployment } from "../indexnow-deploy.mjs";

const SHA = "27be34ce4d99c594b072ab7dab427903b53e088c";
const MINUTE = 60_000;

type Run = { status: string; conclusion: string | null };

const building: Run = { status: "in_progress", conclusion: null };
const done = (conclusion: string): Run => ({ status: "completed", conclusion });
const CHECK_PATH = `/commits/${SHA}/check-runs?check_name=Workers%20Builds%3A%20memory-chess`;

function harness({ polls, mainSha = SHA }: { polls: Run[][]; mainSha?: string }) {
  let clock = 0;
  let poll = 0;
  const calls: string[] = [];
  const logs: string[] = [];
  const api = async (path: string) => {
    calls.push(path);
    if (path === "/git/ref/heads/main") return { object: { sha: mainSha } };
    if (path !== CHECK_PATH) throw new Error(`unexpected ${path}`);
    const runs = polls[Math.min(poll, polls.length - 1)];
    poll += 1;
    return { total_count: runs.length, check_runs: runs };
  };
  const options = {
    api,
    sha: SHA,
    now: () => clock,
    sleep: async (ms: number) => {
      clock += ms;
      if (clock > 60 * MINUTE) throw new Error("waited past an hour: a deadline branch is missing");
    },
    log: (m: string) => logs.push(m),
    pollMs: 20_000,
    timeoutMs: 15 * MINUTE,
  };
  return { options, calls, logs, elapsed: () => clock };
}

describe("waitForDeployment", () => {
  it("returns at once when the Cloudflare build of the sha already succeeded", async () => {
    const h = harness({ polls: [[done("success")]] });
    expect(await waitForDeployment(h.options)).toEqual({ outcome: "live" });
    expect(h.elapsed()).toBe(0);
    expect(h.calls).toEqual([CHECK_PATH]);
  });

  it("waits through a seven minute build that starts a minute after the push", async () => {
    const h = harness({ polls: [...Array(3).fill([]), ...Array(18).fill([building]), [done("success")]] });
    expect(await waitForDeployment(h.options)).toEqual({ outcome: "live" });
    expect(h.elapsed()).toBe(420_000);
  });

  it.each([
    ["failure", "ended failure"],
    ["cancelled", "ended cancelled"],
  ])("fails at once when the build ends %s", async (conclusion, text) => {
    const h = harness({ polls: [[done(conclusion)]] });
    expect(await waitForDeployment(h.options)).toEqual({
      outcome: "failed",
      reason: `the Cloudflare build of 27be34ce4d99 ${text}`,
    });
    expect(h.elapsed()).toBe(0);
  });

  it("keeps waiting for a retried build when an earlier build of the sha failed", async () => {
    const h = harness({ polls: [[building, done("failure")], [building, done("failure")], [done("success"), done("failure")]] });
    expect(await waitForDeployment(h.options)).toEqual({ outcome: "live" });
    expect(h.elapsed()).toBe(40_000);
  });

  it("reports superseded when main moved on and Cloudflare never started this build", async () => {
    const h = harness({ polls: [[]], mainSha: "c5c5908f".padEnd(40, "0") });
    expect(await waitForDeployment(h.options)).toEqual({
      outcome: "superseded",
      reason: "main moved past 27be34ce4d99 before Cloudflare started building it",
    });
    expect(h.calls).toEqual([CHECK_PATH, "/git/ref/heads/main"]);
  });

  it("keeps waiting for a build already running when main moves on", async () => {
    const h = harness({ polls: [[building], [done("success")]], mainSha: "c5c5908f".padEnd(40, "0") });
    expect(await waitForDeployment(h.options)).toEqual({ outcome: "live" });
    expect(h.calls).not.toContain("/git/ref/heads/main");
  });

  it("times out after 15 minutes with no build or an unfinished one", async () => {
    for (const runs of [[], [building]]) {
      const h = harness({ polls: [runs] });
      expect(await waitForDeployment(h.options)).toEqual({
        outcome: "timeout",
        reason: "no successful Cloudflare build of 27be34ce4d99 within 15 minutes",
      });
      expect(h.elapsed()).toBe(15 * MINUTE);
    }
  });

  it("retries a failed API call and still accepts a later success", async () => {
    const h = harness({ polls: [[done("success")]] });
    let failures = 2;
    const api = async (path: string) => {
      if (failures-- > 0) throw new Error("GitHub answered 502.");
      return h.options.api(path);
    };
    expect(await waitForDeployment({ ...h.options, api })).toEqual({ outcome: "live" });
    expect(h.logs).toEqual(["GitHub answered 502.", "GitHub answered 502."]);
    expect(h.elapsed()).toBe(40_000);
  });
});

describe("indexnow-wait-deploy command line", () => {
  it("exits 1 without a token", () => {
    const result = spawnSync("node", [join(__dirname, "..", "indexnow-wait-deploy.mjs"), "--sha", SHA], {
      encoding: "utf8",
      env: { ...process.env, GITHUB_TOKEN: "", GITHUB_REPOSITORY: "o/r" },
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toBe("GITHUB_TOKEN and GITHUB_REPOSITORY are required.\n");
  });

  it("writes deployed=false to GITHUB_OUTPUT and fails visibly when no build is found in time", () => {
    const dir = mkdtempSync(join(tmpdir(), "indexnow-wait-"));
    try {
      const output = join(dir, "out");
      const result = spawnSync("node", [join(__dirname, "..", "indexnow-wait-deploy.mjs"), "--sha", SHA, "--timeout-minutes", "0"], {
        timeout: 30_000,
        encoding: "utf8",
        env: { ...process.env, GITHUB_TOKEN: "t", GITHUB_REPOSITORY: "o/r", GITHUB_OUTPUT: output, GITHUB_API_URL: "http://127.0.0.1:9" },
      });
      expect(result.status).toBe(1);
      expect(result.stdout).toBe(
        `fetch failed\n::error::IndexNow skipped: no successful Cloudflare build of 27be34ce4d99 within 0 minutes. Nothing was submitted; the next successful run sends these pages.\n`,
      );
      expect(readFileSync(output, "utf8")).toBe("deployed=false\n");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("INDEXNOW_ENDPOINT override", () => {
  it("posts to the endpoint passed in deps instead of the real one", async () => {
    const posts: string[] = [];
    const code = await run(["--urls", "https://thememorychess.com/a"], {
      endpoint: "http://127.0.0.1:9/stub",
      fetch: async (url: string) => (posts.push(url), new Response("", { status: 202 })),
      readFile: async () => "",
      writeFile: async () => undefined,
      mkdir: async () => undefined,
      log: () => undefined,
      error: () => undefined,
    });
    expect(code).toBe(0);
    expect(posts).toEqual(["http://127.0.0.1:9/stub"]);
  });
});
