/** One switch for the Pro row and its email signup. Set to false to remove the row, its form and its events; nothing else needs to change. */
export const PRO_INTEREST_ENABLED = true;

/** Lifetime rounds on this device before the row shows, so the clicks come from players who have really played. */
export const PRO_INTEREST_MIN_ROUNDS = 10;

/** Set once this device has joined the Pro email list. A new key, so a device that only pressed the old "I'd want this" button is asked again. */
export const PRO_INTEREST_STORAGE_KEY = "memory-chess-pro-waitlist";

/** Groups for the `rounds_played` dimension of the Pro events, from the gate upward. */
export type ProRoundsBucket = "10-24" | "25-99" | "100+";

export const proRoundsBucket = (rounds: number): ProRoundsBucket => (rounds < 25 ? "10-24" : rounds < 100 ? "25-99" : "100+");

export const isProInterestEligible = (rounds: number, enabled: boolean = PRO_INTEREST_ENABLED): boolean => enabled && rounds >= PRO_INTEREST_MIN_ROUNDS;

export const parseProInterestNoted = (text: string | null): true | null => (text === "true" ? true : null);

const VIEW_KEY = "memory-chess-pro-interest-view";
let viewedWithoutSessionStorage = false;

/** True once per browser session: the first call says so, every later call says no. Falls back to memory when sessionStorage is refused. */
export function claimProInterestView(): boolean {
  try {
    if (window.sessionStorage.getItem(VIEW_KEY) !== null) return false;
    window.sessionStorage.setItem(VIEW_KEY, "1");
    return true;
  } catch {
    if (viewedWithoutSessionStorage) return false;
    viewedWithoutSessionStorage = true;
    return true;
  }
}
