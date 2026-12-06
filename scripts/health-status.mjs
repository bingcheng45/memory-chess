#!/usr/bin/env node
// Reads the "production-health" commit status that the gateway's scheduled check posts (src/lib/cloudflare/healthCron.ts).
//   node scripts/health-status.mjs --sha <commit>  wait until that commit is live and has a fresh result
//   node scripts/health-status.mjs                 check main's latest commit has fresh passing results
// Needs GITHUB_TOKEN (or GH_TOKEN) and GITHUB_REPOSITORY (defaults to bingcheng45/memory-chess).
import { appendFileSync } from "node:fs";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    sha: { type: "string" },
    "wait-minutes": { type: "string", default: "40" },
  },
});

const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
const repo = process.env.GITHUB_REPOSITORY ?? "bingcheng45/memory-chess";
// The read checks refresh at least every 2 hours, the write probe at least daily (src/lib/cloudflare/healthCron.ts).
const CONTEXTS = [
  { context: "production-health", label: "Read checks", maxAgeMinutes: 150 },
  { context: "production-health/write", label: "Sheet write probe", maxAgeMinutes: 26 * 60 },
];
const POLL_MS = 30_000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function github(path) {
  const response = await fetch(`https://api.github.com/repos/${repo}${path}`, {
    headers: { Accept: "application/vnd.github+json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  if (!response.ok) throw new Error(`GitHub ${path} answered ${response.status}`);
  return response.json();
}

async function latestStatuses(sha) {
  const statuses = await github(`/commits/${sha}/statuses?per_page=100`);
  return CONTEXTS.map((entry) => ({ ...entry, status: statuses.find((status) => status.context === entry.context) ?? null }));
}

const sha = values.sha ?? (await github("/commits/main")).sha;
const started = Date.now();
let results = await latestStatuses(sha);

if (values.sha) {
  // A commit gets its first results once it is live, so waiting for them also proves the deploy went out.
  while (results.some((r) => !r.status) && Date.now() - started < Number(values["wait-minutes"]) * 60_000) {
    console.log(`Waiting for production-health results on ${sha.slice(0, 8)}…`);
    await sleep(POLL_MS);
    results = await latestStatuses(sha);
  }
}

let ok = true;
const lines = results.map(({ label, status, maxAgeMinutes }) => {
  if (!status) {
    ok = false;
    return `- ${label}: FAIL, no result. Either this commit never went live (the deploy failed or is stuck), or the gateway's scheduled check stopped (check its Worker logs and the HEALTHCHECK_TOKEN / GITHUB_STATUS_TOKEN secrets).`;
  }
  const ageMinutes = Math.round((Date.now() - Date.parse(status.updated_at)) / 60_000);
  const stale = !values.sha && ageMinutes > maxAgeMinutes;
  const pass = status.state === "success" && !stale;
  ok &&= pass;
  return `- ${label}: ${pass ? "pass" : "FAIL"} (${status.state}, ${ageMinutes} min old${stale ? ", stale: the scheduled check has stopped reporting" : ""}). ${status.description}`;
});

const text = [`Production health: ${ok ? "PASS" : "FAIL"} for ${sha}`, "", ...lines].join("\n");
console.log(text);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
process.exit(ok ? 0 : 1);
