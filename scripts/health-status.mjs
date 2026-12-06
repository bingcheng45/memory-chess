#!/usr/bin/env node
// Reads the "production-health" commit status that the gateway's scheduled check posts (src/lib/cloudflare/healthCron.ts).
//   node scripts/health-status.mjs --sha <commit>  wait until that commit is live and has a fresh result
//   node scripts/health-status.mjs                 check main's latest commit has a passing result under 30 min old
// Needs GITHUB_TOKEN (or GH_TOKEN) and GITHUB_REPOSITORY (defaults to bingcheng45/memory-chess).
import { appendFileSync } from "node:fs";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    sha: { type: "string" },
    "wait-minutes": { type: "string", default: "40" },
    "max-age-minutes": { type: "string", default: "30" },
  },
});

const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
const repo = process.env.GITHUB_REPOSITORY ?? "bingcheng45/memory-chess";
const CONTEXT = "production-health";
const POLL_MS = 30_000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function github(path) {
  const response = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    headers: { Accept: "application/vnd.github+json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  if (!response.ok) throw new Error(`GitHub ${path} answered ${response.status}`);
  return response.json();
}

async function latestStatus(sha) {
  const statuses = await github(`/commits/${sha}/statuses?per_page=100`);
  return statuses.find((status) => status.context === CONTEXT) ?? null;
}

function finish(ok, lines) {
  const text = lines.join("\n");
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
  process.exit(ok ? 0 : 1);
}

const sha = values.sha ?? (await github("/commits/main")).sha;
const started = Date.now();
let status = await latestStatus(sha);

if (values.sha) {
  // Statuses posted before the deploy finished may be stale only in theory: a commit gets its first status once it is live.
  while (!status && Date.now() - started < Number(values["wait-minutes"]) * 60_000) {
    console.log(`Waiting for a ${CONTEXT} result on ${sha.slice(0, 8)}…`);
    await sleep(POLL_MS);
    status = await latestStatus(sha);
  }
}

if (!status) {
  finish(false, [
    `Production health: FAIL for ${sha}`,
    "",
    `No ${CONTEXT} result. Either this commit never went live (the deploy failed or is stuck), or the gateway's scheduled check stopped (check its Worker logs and the HEALTHCHECK_TOKEN / GITHUB_STATUS_TOKEN secrets).`,
  ]);
}

const ageMinutes = Math.round((Date.now() - Date.parse(status.updated_at)) / 60_000);
const stale = !values.sha && ageMinutes > Number(values["max-age-minutes"]);
const ok = status.state === "success" && !stale;
finish(ok, [
  `Production health: ${ok ? "PASS" : "FAIL"} for ${sha}`,
  "",
  `- Result: ${status.state}, ${ageMinutes} min old${stale ? " (stale: the scheduled check has stopped reporting)" : ""}`,
  `- Detail: ${status.description}`,
]);
