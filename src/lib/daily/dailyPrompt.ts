import type { FirstRoundDay } from "@/lib/analytics/events";

/** Experiment E2 in docs/experiments.md. False turns off the result screen's daily prompt and the come-back line. */
export const DAILY_PROMPT_ENABLED = true;

/** A first visit is offered the daily board once this many rounds are done, never before. */
export const FIRST_VISIT_PROMPT_ROUND = 3;

/** The local day the prompt was last shown on this device, so it shows at most once a day. */
export const DAILY_PROMPT_SHOWN_KEY = "memory-chess-daily-prompt-day";

export type DailyPromptTrigger = "round3" | "later_day";

export interface DailyPromptFacts {
  readonly roundsPlayed: number;
  readonly firstRoundDay: FirstRoundDay;
  /** The player's local day. */
  readonly today: string;
  readonly boardType: "daily" | "free";
  /** Today's daily board was already opened on this device, which spends its one try. */
  readonly dailyOpenedToday: boolean;
  readonly shownDay: string | null;
}

/** Why the prompt shows after this round, or null when it does not. */
export function dailyPromptTrigger({ roundsPlayed, firstRoundDay, today, boardType, dailyOpenedToday, shownDay }: DailyPromptFacts): DailyPromptTrigger | null {
  if (boardType === "daily" || dailyOpenedToday || shownDay === today) return null;
  if (firstRoundDay === today) return roundsPlayed === FIRST_VISIT_PROMPT_ROUND ? "round3" : null;
  return roundsPlayed >= 1 ? "later_day" : null;
}

export function readPromptShownDay(): string | null {
  try {
    return window.localStorage.getItem(DAILY_PROMPT_SHOWN_KEY);
  } catch {
    return null;
  }
}

export function markPromptShown(day: string): void {
  try {
    window.localStorage.setItem(DAILY_PROMPT_SHOWN_KEY, day);
  } catch {
    // Without storage the prompt can show again on a later round today, which is the lesser harm.
  }
}
