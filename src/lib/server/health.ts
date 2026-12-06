import "server-only";
import { leaderboardWriter, serviceRoleWriter } from "@/lib/supabase";
import { sheetsRequest } from "@/lib/server/googleSheets";

/** The core features a player relies on. Each check proves the production setup can do the job, not just that code exists. */
export const FEEDBACK_RANGE = "'Game Feedback'!A1:J1";
export const CONTACT_RANGE = "Sheet1!A1:E1";
export const HEALTH_TAB = "Health checks";

export interface HealthCheck {
  name: string;
  ok: boolean;
  detail: string;
}

export interface HealthReport {
  ok: boolean;
  commit: string | null;
  checkedAt: string;
  checks: HealthCheck[];
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown error";
}

async function runCheck(name: string, check: () => Promise<string>): Promise<HealthCheck> {
  try {
    return { name, ok: true, detail: await check() };
  } catch (error) {
    return { name, ok: false, detail: describe(error) };
  }
}

async function readRange(range: string): Promise<string> {
  const response = await sheetsRequest(`/values/${encodeURIComponent(range)}`);
  if (!response.ok) throw new Error(`Sheets read of ${range} failed with status ${response.status}`);
  return `read ${range}`;
}

async function ensureHealthTab(): Promise<void> {
  const response = await sheetsRequest("?fields=sheets.properties.title");
  if (!response.ok) throw new Error(`Sheets metadata read failed with status ${response.status}`);
  const body = (await response.json()) as { sheets?: { properties?: { title?: string } }[] };
  if (body.sheets?.some((sheet) => sheet.properties?.title === HEALTH_TAB)) return;

  const created = await sheetsRequest(":batchUpdate", {
    method: "POST",
    body: JSON.stringify({ requests: [{ addSheet: { properties: { title: HEALTH_TAB } } }] }),
  });
  if (!created.ok) throw new Error(`Creating the ${HEALTH_TAB} tab failed with status ${created.status}`);
}

async function writeProbe(commit: string | null, checkedAt: string): Promise<string> {
  await ensureHealthTab();
  const range = `'${HEALTH_TAB}'!A:C`;
  const query = new URLSearchParams({ valueInputOption: "RAW", insertDataOption: "INSERT_ROWS" });
  const response = await sheetsRequest(`/values/${encodeURIComponent(range)}:append?${query}`, {
    method: "POST",
    body: JSON.stringify({ values: [[checkedAt, commit ?? "unknown", "health check write probe"]] }),
  });
  if (!response.ok) throw new Error(`Sheets append to ${HEALTH_TAB} failed with status ${response.status}`);
  return `wrote a row to ${HEALTH_TAB}`;
}

async function leaderboardCheck(): Promise<string> {
  // Migration 0006 refuses score writes from the anon key, so saving scores needs the service_role client.
  if (!serviceRoleWriter) throw new Error("Score saving is off: no service_role Supabase client (key missing or wrong, or SUPABASE_READ_ONLY=true)");
  const writer = leaderboardWriter();
  if (writer !== serviceRoleWriter) throw new Error("Scores would be written with the anon key, which the database refuses");
  const { error } = await serviceRoleWriter
    .from("leaderboard_entries")
    .select("count", { count: "exact", head: true });
  if (error) throw new Error(`Supabase read failed: ${error.message}`);
  return "service_role client reads leaderboard_entries";
}

export async function runHealthChecks({ write }: { write: boolean }): Promise<HealthReport> {
  const commit = process.env.BUILD_COMMIT_SHA || null;
  const checkedAt = new Date().toISOString();
  const checks = await Promise.all([
    runCheck("feedback sheet", () => readRange(FEEDBACK_RANGE)),
    runCheck("contact sheet", () => readRange(CONTACT_RANGE)),
    runCheck("leaderboard scores", leaderboardCheck),
    ...(write ? [runCheck("sheet write", () => writeProbe(commit, checkedAt))] : []),
  ]);
  return { ok: checks.every((check) => check.ok), commit, checkedAt, checks };
}
