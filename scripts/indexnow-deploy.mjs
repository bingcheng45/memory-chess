// Cloudflare Workers Builds reports each build of main as this check run. Its deploy step runs `npm run cf:deploy`,
// so a successful run means the app and the gateway of that commit are live.
const BUILD_CHECK = "Workers Builds: memory-chess";
const MINUTE = 60_000;

export async function waitForDeployment({ api, sha, now, sleep, log, pollMs, timeoutMs }) {
  const short = sha.slice(0, 12);
  const start = now();
  for (;;) {
    try {
      const { check_runs: runs } = await api(`/commits/${sha}/check-runs?check_name=${encodeURIComponent(BUILD_CHECK)}`);
      if (runs.some((run) => run.conclusion === "success")) return { outcome: "live" };
      if (runs.length > 0 && runs.every((run) => run.status === "completed")) {
        return { outcome: "failed", reason: `the Cloudflare build of ${short} ended ${runs[0].conclusion}` };
      }
      // Workers Builds drops a queued build once a newer commit arrives, and that commit's run submits these pages too.
      if (runs.length === 0 && (await api("/git/ref/heads/main")).object.sha !== sha) {
        return { outcome: "superseded", reason: `main moved past ${short} before Cloudflare started building it` };
      }
    } catch (cause) {
      log(cause.message);
    }
    if (now() - start >= timeoutMs) {
      return { outcome: "timeout", reason: `no successful Cloudflare build of ${short} within ${timeoutMs / MINUTE} minutes` };
    }
    await sleep(pollMs);
  }
}
