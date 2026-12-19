import { NextResponse } from "next/server";
import { PRO_INTEREST_ENABLED } from "@/lib/proInterest";
import { parseWaitlistSignup } from "@/lib/proWaitlist";
import { appendGoogleSheetRow, ensureSheetTab, SheetsConfigError } from "@/lib/server/googleSheets";
import { clientAddress, fixedWindowLimiter } from "@/lib/server/rateLimit";
import { isJson, readBodyWithinLimit } from "@/lib/server/requestBody";
import { reportServerError } from "@/lib/server/serverErrors";

export const runtime = "nodejs";

/** An address of 254 characters and an empty honeypot fit with room to spare. */
const MAX_BODY_BYTES = 1024;

const WAITLIST_TAB = "Pro waitlist";
const WAITLIST_HEADER = ["Signed up (UTC)", "Email"] as const;

/** A person signs up once; more than this from one address is a script filling the sheet. */
const SIGNUPS_PER_WINDOW = 3;
const allowSignup = fixedWindowLimiter({ limit: SIGNUPS_PER_WINDOW, windowMs: 10 * 60_000, maxKeys: 5_000 });

const refuse = (error: string, status: number, headers?: HeadersInit) => NextResponse.json({ error }, { status, headers });

/** Stores one address in its own tab of the contact spreadsheet. The address is never logged or reported. */
export async function POST(request: Request) {
  if (!PRO_INTEREST_ENABLED) return refuse("closed", 404);
  const verdict = allowSignup(clientAddress(request.headers), Date.now());
  if (!verdict.allowed) return refuse("busy", 429, { "Retry-After": String(verdict.retryAfterSeconds) });

  if (!isJson(request.headers.get("content-type"))) return refuse("invalid", 415);

  const text = await readBodyWithinLimit(request, MAX_BODY_BYTES);
  if (text === null) return refuse("invalid", 413);

  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return refuse("invalid", 400);
  }

  const signup = parseWaitlistSignup(body);
  if (signup.kind === "invalid") return refuse("invalid", 400);
  if (signup.kind === "bot") return NextResponse.json({ success: true });

  try {
    await ensureSheetTab(WAITLIST_TAB, WAITLIST_HEADER);
    await appendGoogleSheetRow({
      range: `'${WAITLIST_TAB}'!A:B`,
      row: [new Date().toISOString(), signup.email],
      valueInputOption: "RAW",
    });
  } catch (error: unknown) {
    const cause = error instanceof Error ? error.message : "Unknown error";
    const unavailable = error instanceof SheetsConfigError;
    console.error("Pro waitlist signup not saved:", cause);
    reportServerError("POST /api/pro-waitlist", unavailable ? "unavailable" : "failed", cause);
    return unavailable ? refuse("unavailable", 503) : refuse("notSaved", 502);
  }

  return NextResponse.json({ success: true });
}
