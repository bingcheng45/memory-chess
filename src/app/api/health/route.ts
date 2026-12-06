import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { runHealthChecks } from "@/lib/server/health";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function tokenMatches(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Runs the production health checks. Only callers holding HEALTHCHECK_TOKEN may run it, since a write probe adds a sheet row. */
export async function POST(request: Request) {
  const expected = process.env.HEALTHCHECK_TOKEN;
  if (!expected) {
    return NextResponse.json({ error: "Health checks are not configured" }, { status: 503, headers: NO_STORE });
  }

  const given = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!tokenMatches(given, expected)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });
  }

  const write = new URL(request.url).searchParams.get("write") === "1";
  const report = await runHealthChecks({ write });
  return NextResponse.json(report, { status: report.ok ? 200 : 503, headers: NO_STORE });
}
