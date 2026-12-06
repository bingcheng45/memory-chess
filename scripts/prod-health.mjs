#!/usr/bin/env node
// Runs the production health checks (POST /api/health) and fails when any core feature is broken.
//   node scripts/prod-health.mjs                 check the live site now
//   node scripts/prod-health.mjs --sha <commit>  first wait until that commit's build is live
//   node scripts/prod-health.mjs --write         also write a probe row to the sheet's Health checks tab
// Needs HEALTHCHECK_TOKEN. HEALTH_URL overrides https://thememorychess.com/api/health.
import { appendFileSync } from "node:fs";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    sha: { type: "string" },
    write: { type: "boolean", default: false },
    "wait-minutes": { type: "string", default: "30" },
  },
});

const token = process.env.HEALTHCHECK_TOKEN;
if (!token) {
  console.error("HEALTHCHECK_TOKEN is not set.");
  process.exit(1);
}

const base = process.env.HEALTH_URL ?? "https://thememorychess.com/api/health";
const POLL_MS = 20_000;
const deadline = Date.now() + Number(values["wait-minutes"]) * 60_000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function check(write) {
  const response = await fetch(`${base}${write ? "?write=1" : ""}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await response.json().catch(() => ({}));
  return { status: response.status, body };
}

let result = await check(false);
if (values.sha) {
  while (result.body.commit !== values.sha) {
    if (Date.now() > deadline) {
      console.error(`Gave up after ${values["wait-minutes"]} min: live build is ${result.body.commit ?? `unknown (HTTP ${result.status})`}, expected ${values.sha}. The deploy failed or is stuck.`);
      process.exit(1);
    }
    console.log(`Waiting for ${values.sha.slice(0, 8)}; live is ${result.body.commit?.slice(0, 8) ?? `HTTP ${result.status}`}.`);
    await sleep(POLL_MS);
    result = await check(false);
  }
}
if (values.write) result = await check(true);

const checks = Array.isArray(result.body.checks) ? result.body.checks : [];
const lines = [
  `Production health: ${result.body.ok ? "PASS" : "FAIL"} (HTTP ${result.status}, build ${result.body.commit ?? "unknown"}, ${result.body.checkedAt ?? new Date().toISOString()})`,
  "",
  "| Feature | Result | Detail |",
  "| --- | --- | --- |",
  ...checks.map((c) => `| ${c.name} | ${c.ok ? "pass" : "FAIL"} | ${c.detail} |`),
];
if (!checks.length) lines.push(`| endpoint | FAIL | ${JSON.stringify(result.body).slice(0, 200)} |`);
console.log(lines.join("\n"));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join("\n")}\n`);

process.exit(result.body.ok === true ? 0 : 1);
