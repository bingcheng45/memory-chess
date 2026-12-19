import type { AppBinding } from "./gateway";

/**
 * The gateway's scheduled health check. It runs the app's /api/health through the service binding, which Bot Fight
 * Mode never sees, and reports to GitHub as commit statuses on the build that is live:
 * - "production-health": the read checks, run every 10 minutes. GitHub keeps at most 1,000 statuses per commit and
 *   context, so a result is posted only when it changes or the last one is 2 hours old (about 80 days of headroom).
 * - "production-health/write": the sheet write probe, run once on each newly live commit and daily at 01:17 UTC. It has
 *   its own context so a read-only pass never hides a failed write.
 * The Production health workflow reads both, so GitHub's runners never have to reach the site.
 */
export const HEALTH_STATUS_CONTEXT = "production-health";
export const WRITE_STATUS_CONTEXT = "production-health/write";
export const WRITE_PROBE_CRON = "17 1 * * *";
export const STATUS_REFRESH_MS = 2 * 60 * 60 * 1_000;
const HEALTH_URL = "https://thememorychess.com/api/health";

interface HealthReport {
  ok?: boolean;
  commit?: string | null;
  checks?: { name: string; ok: boolean; detail: string }[];
}

interface CommitStatus {
  context: string;
  state: string;
  description: string | null;
  updated_at: string;
}

export interface HealthCronEnv {
  app: AppBinding;
  healthToken?: string;
  githubToken?: string;
  repo: string;
  /** True on the daily write-probe cron. */
  daily: boolean;
  fetchImpl?: typeof fetch;
  now?: number;
}

export interface PostedStatus {
  context: string;
  state: "success" | "failure";
  description: string;
}

export type HealthCronOutcome =
  | { ok: true; commit: string; posted: PostedStatus[]; healthy: boolean }
  | { ok: false; reason: string };

/** What the commit status says, within GitHub's 140-character limit. */
export function describeReport(report: HealthReport): string {
  const checks = report.checks ?? [];
  const failing = checks.filter((check) => !check.ok);
  const text = failing.length
    ? `Failing: ${failing.map((check) => `${check.name} (${check.detail})`).join("; ")}`
    : `All ${checks.length} core features pass${checks.some((check) => check.name === "sheet write") ? ", sheet write included" : ""}`;
  return text.length > 140 ? `${text.slice(0, 139)}…` : text;
}

/** Whether a new read result is worth one of the commit's limited statuses. */
export function shouldPost(previous: CommitStatus | undefined, next: PostedStatus, now: number): boolean {
  if (!previous) return true;
  if (previous.state !== next.state || previous.description !== next.description) return true;
  return now - Date.parse(previous.updated_at) >= STATUS_REFRESH_MS;
}

export async function runScheduledHealth(env: HealthCronEnv): Promise<HealthCronOutcome> {
  if (!env.healthToken) return { ok: false, reason: "HEALTHCHECK_TOKEN is not set on the gateway" };
  if (!env.githubToken) return { ok: false, reason: "GITHUB_STATUS_TOKEN is not set on the gateway" };
  const fetchImpl = env.fetchImpl ?? fetch;
  const now = env.now ?? Date.now();
  const githubHeaders = {
    Authorization: `Bearer ${env.githubToken}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "memory-chess-health-cron",
  };

  const runHealth = async (write: boolean) => {
    const response = await env.app.fetch(
      new Request(`${HEALTH_URL}${write ? "?write=1" : ""}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${env.healthToken}` },
      }),
    );
    return { status: response.status, report: (await response.json().catch(() => ({}))) as HealthReport };
  };

  const read = await runHealth(false);
  const commit = read.report.commit;
  if (!commit) return { ok: false, reason: `Health endpoint gave no build commit (HTTP ${read.status})` };

  const listed = await fetchImpl(`https://api.github.com/repos/${env.repo}/commits/${commit}/statuses?per_page=100`, {
    headers: githubHeaders,
  });
  if (!listed.ok) return { ok: false, reason: `GitHub refused to list statuses (HTTP ${listed.status})` };
  const statuses = (await listed.json()) as CommitStatus[];
  const latest = (context: string) => statuses.find((status) => status.context === context);

  const toPost: PostedStatus[] = [];
  const readStatus: PostedStatus = {
    context: HEALTH_STATUS_CONTEXT,
    state: read.report.ok === true ? "success" : "failure",
    description: describeReport(read.report),
  };
  if (shouldPost(latest(HEALTH_STATUS_CONTEXT), readStatus, now)) toPost.push(readStatus);

  let healthy = readStatus.state === "success";
  if (env.daily || !latest(WRITE_STATUS_CONTEXT)) {
    const write = await runHealth(true);
    const writeStatus: PostedStatus = {
      context: WRITE_STATUS_CONTEXT,
      state: write.report.ok === true ? "success" : "failure",
      description: describeReport(write.report),
    };
    healthy &&= writeStatus.state === "success";
    toPost.push(writeStatus);
  }

  for (const status of toPost) {
    const posted = await fetchImpl(`https://api.github.com/repos/${env.repo}/statuses/${commit}`, {
      method: "POST",
      headers: githubHeaders,
      body: JSON.stringify(status),
    });
    if (!posted.ok) return { ok: false, reason: `GitHub refused the ${status.context} status (HTTP ${posted.status})` };
  }
  return { ok: true, commit, posted: toPost, healthy };
}
