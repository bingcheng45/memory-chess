import { parseUtcDay } from "@/lib/lab/daily";
import { localizedUrl } from "@/lib/seo/alternates";

/**
 * Experiment E7 in docs/experiments.md: the first board whose result is shared as text with a link. It waits for E2,
 * the daily prompt, to end, since both tests move how many players return. Null turns it off.
 */
export const DAILY_SHARE_FROM: string | null = "2027-01-23";

export const showsDailyShare = (day: string): boolean => DAILY_SHARE_FROM !== null && day >= DAILY_SHARE_FROM;

/** On a shared link, the board's date and nothing else, so a visit that a share brought can be counted. */
export const DAILY_SHARED_PARAM = "shared";

export const dailyShareLink = (day: string, locale: string): string => `${localizedUrl("/daily", locale)}?${DAILY_SHARED_PARAM}=${day}`;

export const sharedDailyDay = (search: string): string | null => parseUtcDay(new URLSearchParams(search).get(DAILY_SHARED_PARAM));
