import { appendFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { waitForDeployment } from "./indexnow-deploy.mjs";

const MINUTE = 60_000;
const argv = process.argv.slice(2);
const option = (name, fallback) => {
  const at = argv.indexOf(name);
  return at === -1 ? fallback : argv[at + 1];
};

const { GITHUB_TOKEN, GITHUB_REPOSITORY, GITHUB_OUTPUT, GITHUB_API_URL = "https://api.github.com" } = process.env;
const sha = option("--sha");
if (!GITHUB_TOKEN || !GITHUB_REPOSITORY || !sha) {
  console.error("GITHUB_TOKEN and GITHUB_REPOSITORY are required.");
  process.exit(1);
}

async function api(path) {
  const response = await fetch(`${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}${path}`, {
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: "application/vnd.github+json" },
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}.`);
  return response.json();
}

const result = await waitForDeployment({
  api,
  sha,
  now: Date.now,
  sleep,
  log: console.log,
  pollMs: 20_000,
  timeoutMs: Number(option("--timeout-minutes", 15)) * MINUTE,
});

const skipped = (reason) => [`::error::IndexNow skipped: ${reason}. Nothing was submitted; the next successful run sends these pages.`, 1];
const REPORT = {
  live: () => ["The Cloudflare build of this commit is live.", 0],
  superseded: (reason) => [`::notice::IndexNow skipped: ${reason}. The newer commit's run submits its pages.`, 0],
  failed: skipped,
  timeout: skipped,
};
const [message, exitCode] = REPORT[result.outcome](result.reason);
console.log(message);
if (GITHUB_OUTPUT) appendFileSync(GITHUB_OUTPUT, `deployed=${result.outcome === "live"}\n`);
process.exitCode = exitCode;
