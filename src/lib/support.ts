import { isObject } from "@/lib/lab/guards";

/**
 * Where a player can chip in toward the game: a Ko-fi, Buy Me a Coffee or Stripe payment-link page. An empty value
 * draws nothing anywhere, so the site never shows a support link that goes nowhere.
 */
export const SUPPORT = { url: "https://ko-fi.com/bingcheng45" };

export const SUPPORT_PLACEMENTS = ["result", "dashboard", "footer"] as const;

/** Where the link sits. It becomes the element id, which GA4's outbound-click measurement reports as `link_id`. */
export type SupportPlacement = (typeof SUPPORT_PLACEMENTS)[number];

/** Finished rounds before the ask appears on the result and dashboard screens. About the median player: a first visit is never asked. */
export const SUPPORT_MIN_ROUNDS = 10;

/** The two ways a player turns the ask off for good. `supported` is "I already did". */
export const SUPPORT_DISMISS_REASONS = ["hide", "supported"] as const;
export type SupportDismissReason = (typeof SUPPORT_DISMISS_REASONS)[number];

/** The ask sits on the result and dashboard screens only; the footer link has no controls. */
export type SupportAskPlacement = Exclude<SupportPlacement, "footer">;

export const SUPPORT_ASK_KEY = "memory-chess-support-ask";

/** What this device remembers about the ask: how it was turned off, and the last local day it was put in front of the player. */
export interface SupportAskRecord {
  readonly dismissed?: SupportDismissReason;
  readonly shownDay?: string;
}

const CALENDAR_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Anything this version did not write reads as no record, so a damaged value shows the ask as before. */
export function parseSupportAskRecord(text: string | null): SupportAskRecord | null {
  if (text === null) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isObject(raw)) return null;
  const { dismissed, shownDay } = raw;
  if (dismissed !== undefined && !SUPPORT_DISMISS_REASONS.some((reason) => reason === dismissed)) return null;
  if (shownDay !== undefined && !(typeof shownDay === "string" && CALENDAR_DAY.test(shownDay))) return null;
  return { ...(dismissed !== undefined && { dismissed: dismissed as SupportDismissReason }), ...(shownDay !== undefined && { shownDay }) };
}

/** A local calendar day as `YYYY-MM-DD`: the cap counts the player's own days, not UTC's. */
export const localDay = (date: Date): string =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part, index) => String(part).padStart(index === 0 ? 4 : 2, "0")).join("-");

/** Never after a dismissal, and at most once per local calendar day on this device. */
export const asksOn = (record: SupportAskRecord | null, today: string): boolean =>
  record === null || (record.dismissed === undefined && record.shownDay !== today);

export const isSupportAsk = (finishedRounds: number): boolean => SUPPORT.url !== "" && finishedRounds >= SUPPORT_MIN_ROUNDS;
