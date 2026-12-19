#!/usr/bin/env node
// Runs docs/weekly-review/scorecard-queries.sql against PostHog and prints a markdown table.
//   POSTHOG_PERSONAL_API_KEY=... node scripts/weekly-scorecard.mjs [--start 2026-12-14 --end 2026-12-21]
// Default window is the last full Monday to Sunday week. Read-only: it only sends HogQL SELECTs.
// Optional env: POSTHOG_HOST (default https://us.posthog.com), POSTHOG_PROJECT_ID (default 675523).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { fillWindow, lastFullWeek, parseQueries, renderTable } from "./weekly-scorecard-lib.mjs";

const SETUP = `No PostHog key found. Setup:
  1. PostHog > your avatar > Personal API keys > Create. Scope: "Query: read" only.
  2. export POSTHOG_PERSONAL_API_KEY=phx_...   (keep it in your shell or password manager, never in the repo)
  3. If your project is on the EU cloud, also: export POSTHOG_HOST=https://eu.posthog.com
  4. node scripts/weekly-scorecard.mjs
The queries are in docs/weekly-review/scorecard-queries.sql. You can also paste any of them into PostHog's SQL editor after replacing {{start}} and {{end}}.`;

const key = process.env.POSTHOG_PERSONAL_API_KEY;
if (!key) {
  console.log(SETUP);
  process.exit(0);
}

const here = dirname(fileURLToPath(import.meta.url));
const host = (process.env.POSTHOG_HOST ?? "https://us.posthog.com").replace(/\/$/, "");
const project = process.env.POSTHOG_PROJECT_ID ?? "675523";
const week = lastFullWeek(new Date());
const { values } = parseArgs({
  options: { start: { type: "string", default: week.start }, end: { type: "string", default: week.end } },
});

async function run(sql) {
  const res = await fetch(`${host}/api/projects/${project}/query/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: { kind: "HogQLQuery", query: sql } }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

const queries = parseQueries(readFileSync(join(here, "../docs/weekly-review/scorecard-queries.sql"), "utf8"));
const blocks = [];
const failures = [];
for (const q of queries) {
  try {
    const { columns, results } = await run(fillWindow(q.sql, values.start, values.end));
    blocks.push({ title: q.title, status: q.status, columns, results });
  } catch (error) {
    failures.push(`${q.key}: ${error.message}`);
  }
}
console.log(`Window ${values.start} to ${values.end} (end exclusive). Counted by distinct_id, bots excluded.\n`);
console.log(renderTable(blocks));
if (failures.length) {
  console.error(`\nFailed queries:\n${failures.join("\n")}`);
  process.exitCode = 1;
}
