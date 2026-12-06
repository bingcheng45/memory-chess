import type { AppBinding } from "./gateway";

/**
 * The gateway's scheduled health check. It runs the app's /api/health through the service binding, which Bot Fight
 * Mode never sees, and posts the result as the "production-health" commit status on the build that is live. The
 * Production health workflow reads that status, so GitHub's runners never have to reach the site.
 */
export const HEALTH_STATUS_CONTEXT = "production-health";
export const WRITE_PROBE_CRON = "17 1 * * *";
const HEALTH_URL = "https://thememorychess.com/api/health";

interface HealthReport {
  ok?: boolean;
  commit?: string | null;
  checks?: { name: string; ok: boolean; detail: string }[];
}

export interface HealthCronEnv {
  app: AppBinding;
  healthToken?: string;
  githubToken?: string;
  repo: string;
  write: boolean;
  fetchImpl?: typeof fetch;
}

export type HealthCronOutcome =
  | { posted: true; commit: string; state: "success" | "failure"; description: string }
  | { posted: false; reason: string };

/** What the commit status says, within GitHub's 140-character limit. */
export function describeReport(report: HealthReport): string {
  const checks = report.checks ?? [];
  const failing = checks.filter((check) => !check.ok);
  const text = failing.length
    ? `Failing: ${failing.map((check) => `${check.name} (${check.detail})`).join("; ")}`
    : `All ${checks.length} core features pass${checks.some((check) => check.name === "sheet write") ? ", sheet write included" : ""}`;
  return text.length > 140 ? `${text.slice(0, 139)}…` : text;
}

export async function runScheduledHealth(env: HealthCronEnv): Promise<HealthCronOutcome> {
  if (!env.healthToken) return { posted: false, reason: "HEALTHCHECK_TOKEN is not set on the gateway" };
  if (!env.githubToken) return { posted: false, reason: "GITHUB_STATUS_TOKEN is not set on the gateway" };

  const response = await env.app.fetch(
    new Request(`${HEALTH_URL}${env.write ? "?write=1" : ""}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.healthToken}` },
    }),
  );
  const report = (await response.json().catch(() => ({}))) as HealthReport;
  if (!report.commit) return { posted: false, reason: `Health endpoint gave no build commit (HTTP ${response.status})` };

  const state = report.ok === true ? "success" : "failure";
  const description = describeReport(report);
  const fetchImpl = env.fetchImpl ?? fetch;
  const posted = await fetchImpl(`https://api.github.com/repos/${env.repo}/statuses/${report.commit}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.githubToken}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "memory-chess-health-cron",
    },
    body: JSON.stringify({ state, context: HEALTH_STATUS_CONTEXT, description }),
  });
  if (!posted.ok) return { posted: false, reason: `GitHub refused the commit status (HTTP ${posted.status})` };
  return { posted: true, commit: report.commit, state, description };
}
