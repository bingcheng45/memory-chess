import { capturePostHog, registerPostHog } from "@/lib/analytics/posthog";
import type { DAILY_BOARD, LeaderboardDifficulty } from "@/types/leaderboard";
import type { SearchOutcome } from "@/lib/seo/learn/search";
import type { ShareNetwork } from "@/lib/shareIntents";
import type { ResultView } from "@/lib/store/gameStore";
import type { BeatId } from "@/lib/home/intro/introBeats";
import type { ProRoundsBucket } from "@/lib/proInterest";
import type { PlaceMethod } from "@/lib/round/round";
import type { SupportAskPlacement, SupportDismissReason, SupportPlacement } from "@/lib/support";
import type { DailyPromptTrigger } from "@/lib/daily/dailyPrompt";

/** Where a round was started from. `link` is a round link that names no known source. */
export const ROUND_SOURCES = [
  "home_quick",
  "home_intro",
  "home_tier",
  "calibration",
  "calibration_cta",
  "guide_cta",
  "guide_try",
  "blindfold_page",
  "trainer_page",
  "article_cta",
  "game_form",
  "tile_drill",
  "try_again",
  "insight",
  "result_next",
  "plan",
  "daily",
  "review",
  "dashboard",
  "share",
  "link",
] as const;

export type RoundSource = (typeof ROUND_SOURCES)[number];

/** Sources no control sends any more. A lab record written while one did still carries it, so an import accepts it. */
export const RETIRED_ROUND_SOURCES = ["game_quick"] as const;
export type RecordedRoundSource = RoundSource | (typeof RETIRED_ROUND_SOURCES)[number];
export const RECORDED_ROUND_SOURCES: readonly RecordedRoundSource[] = [...ROUND_SOURCES, ...RETIRED_ROUND_SOURCES];

export function roundSourceFrom(value: string | null): RoundSource {
  return ROUND_SOURCES.find((source) => source === value) ?? "link";
}

/** Lab parts with a link or a control: the unlock strip, each §06 panel that can go stale, the insights a finding links from, the plans and goal, the daily board, the review queue on the forgetting curve, the leaderboard standing check, and the card on the result screen. */
export type LabPanel =
  | "unlock"
  | "span"
  | "piecesHeld"
  | "trend"
  | "speed"
  | "missMap"
  | "streak"
  | "bests"
  | "typeRecall"
  | "insights"
  | "plans"
  | "goal"
  | "daily"
  | "curve"
  | "board"
  | "resultCard";

/** What the player did: follow a link, start, stop or finish a plan, set or clear a goal, or check a standing. Never which plan or goal, and never an entry id or rank. */
export type LabPanelAction = "play" | "guide" | "next" | "next_round" | "start" | "stop" | "finish" | "setGoal" | "clearGoal" | "check";

/** Sent only for a blindfold round, which studies notation instead of the board; a board round sends no mode. */
export type RoundMode = "blindfold";

export type RoundStartParams = { piece_count: number; memorize_time: number; round_source: RoundSource; round_mode?: RoundMode };

/** A round's count among the player's game rounds on this device, in groups so the GA4 dimension keeps few values. */
export type RoundsPlayedGroup = "1" | "2-5" | "6+";

export const roundsPlayedGroup = (rounds: number): RoundsPlayedGroup => (rounds <= 1 ? "1" : rounds <= 5 ? "2-5" : "6+");

/** A record saved before the first round's day was kept. Its days since the first round stay unknown, never guessed. */
export const UNKNOWN_FIRST_DAY = "unknown";

/** The local day of the player's first game round on this device, UNKNOWN_FIRST_DAY, or null before any round. */
export type FirstRoundDay = string | typeof UNKNOWN_FIRST_DAY | null;

const utcDayMs = (day: string) => {
  const [year, month, date] = day.split("-").map(Number);
  return Date.UTC(year, month - 1, date);
};

/** Whole local days from the first round's day to `today`, 0 on the first day. A clock set back before the first day is unknown too. */
export function daysSinceFirstRound(firstRoundDay: FirstRoundDay, today: string): number | typeof UNKNOWN_FIRST_DAY {
  if (firstRoundDay === null || firstRoundDay === UNKNOWN_FIRST_DAY) return UNKNOWN_FIRST_DAY;
  const days = Math.round((utcDayMs(today) - utcDayMs(firstRoundDay)) / 86_400_000);
  return days >= 0 ? days : UNKNOWN_FIRST_DAY;
}

/**
 * Whether a finished game round is a return visit, read from the device's own game record: GA4 event-scoped custom
 * dimensions `days_since_first_round`, `rounds_played` and `board_type`. No id, name, date or score is added.
 */
export type ReturnVisitParams = {
  days_since_first_round: number | typeof UNKNOWN_FIRST_DAY;
  rounds_played: RoundsPlayedGroup;
  /** `daily` for today's daily board, `free` for every other round, a review included. */
  board_type: "daily" | "free";
};

/**
 * The GA4 event contract. Round events carry the setting, the score and `round_source`, never `source`, which
 * GA4 reads as the session's traffic source. A game round's round_complete also carries ReturnVisitParams, which
 * the homepage calibration does not send. Lab events carry counts and fixed ids only, never positions,
 * squares, round ids, dates or streak lengths, which the privacy page promises.
 */
export type FunnelEvent =
  | {
      name: "round_start";
      params: RoundStartParams;
    }
  | {
      name: "round_complete";
      params: {
        piece_count: number;
        memorize_time: number;
        correct_pieces: number;
        accuracy: number;
        round_source: RoundSource;
        round_mode?: RoundMode;
        /** The result view the round was reviewed in. Sent by game rounds only; the homepage calibration has no toggle. */
        result_view?: ResultView;
      } & Partial<ReturnVisitParams>;
    }
  /** The player switched the result screen between side by side and one board. */
  | {
      name: "result_view_select";
      params: { result_view: ResultView };
    }
  | {
      name: "score_submit";
      params: { difficulty: LeaderboardDifficulty | typeof DAILY_BOARD; piece_count: number; round_mode?: RoundMode };
    }
  | {
      name: "article_like";
      params: { slug: string };
    }
  | {
      name: "article_tile_click";
      params: { slug: string; action: "read" | "drill" | "drill_original" };
    }
  | {
      name: "lab_export";
      params: { rounds: number };
    }
  | {
      name: "lab_import";
      params: { added: number; rejected: number };
    }
  /** `surface` is sent only from the result screen's save line; the home record tools send none. Never `source`, as above. */
  | {
      name: "lab_backup_interest";
      params: { rounds: number; surface?: BackupInterestSurface };
    }
  /** Once per page view, when §06 first scrolls into sight. */
  | {
      name: "lab_section_view";
      params: Record<string, never>;
    }
  /** The home intro played by itself, on a first visit. Never why it did not play for anyone else. */
  | {
      name: "home_intro_shown";
      params: Record<string, never>;
    }
  /** The home intro played again from the hero's replay link. */
  | {
      name: "home_intro_replayed";
      params: Record<string, never>;
    }
  /** Skip or Esc ended the intro, at this beat. */
  | {
      name: "home_intro_skipped";
      params: { beat: BeatId; play: IntroPlay };
    }
  | {
      name: "home_intro_completed";
      params: { play: IntroPlay };
    }
  | {
      name: "lab_panel_action";
      params: { panel: LabPanel; action: LabPanelAction };
    }
  /** How the progress card left the dashboard: the share sheet, a saved or copied image, the caption copied, or a network's post page. Never its figures. */
  | {
      name: "lab_dashboard_share";
      params: ShareParams;
    }
  /** One settled Learn search. Never the words typed, only how many characters, as the privacy page promises. */
  | {
      name: "learn_search";
      params: { query_length: number; results: number; top: string; outcome: SearchOutcome; surface: LearnSearchSurface };
    }
  | {
      name: "learn_search_select";
      params: { slug: string; rank: number; matched_question: boolean; surface: LearnSearchSurface };
    }
  /** The same for a round's result card on /game. Never the round's score or position. */
  | {
      name: "result_share";
      params: ShareParams | DailyShareParams;
    }
  /** A visit opened from a shared daily result (experiment E7). Never the board's date or who shared it. */
  | {
      name: "share_link_open";
      params: { board_type: "daily" };
    }
  /** A shop link followed from a guide. GA4's page_location already names the guide; `placement` names the link and `item` the shelf entry. */
  | {
      name: "affiliate_click";
      params: { store: "amazon"; placement: "block" | "inline" | "shelf"; item?: string };
    }
  /** A shop link was at least half on screen, once per page view. The denominator for `affiliate_click`. */
  | {
      name: "affiliate_block_view";
      params: { store: "amazon"; placement: "block" | "inline" | "shelf" };
    }
  /** The support link was followed. Only where it sat, never who followed it. */
  | {
      name: "support_click";
      params: { placement: SupportPlacement };
    }
  /** A support link was at least half on screen in a visible tab, once per page view. The denominator for `support_click`. */
  | {
      name: "support_view";
      params: { placement: SupportPlacement };
    }
  /** The player turned the support ask off on this device: "hide" or "I already did". Only which and where, never who. */
  | {
      name: "support_dismiss";
      params: { reason: SupportDismissReason; placement: SupportAskPlacement };
    }
  /** The daily board's calendar file was downloaded. Only where the button was, never the visitor's time zone. */
  | {
      name: "reminder_set";
      params: { surface: ReminderSurface };
    }
  /** The result screen offered today's daily board (experiment E2). `rounds_played` is the device's group, as on round_complete. */
  | {
      name: "daily_prompt_shown";
      params: { trigger: DailyPromptTrigger; rounds_played: RoundsPlayedGroup };
    }
  /** The player followed that offer. The round it starts reports as round_start with round_source `daily`. */
  | {
      name: "daily_prompt_click";
      params: { trigger: DailyPromptTrigger };
    }
  /** The daily board's result, straight after the round, asked the player to come back tomorrow. */
  | {
      name: "daily_come_back_shown";
      params: Record<string, never>;
    }
  /** The Pro interest row was at least half on screen in a visible tab, once per browser session. The denominator for `pro_interest_click`. */
  | {
      name: "pro_interest_view";
      params: { rounds_played: ProRoundsBucket };
    }
  /** The player pressed "Email me when it opens" on the Pro row. Sent with `pro_signup_open` on the same press. */
  | {
      name: "pro_interest_click";
      params: { rounds_played: ProRoundsBucket; surface: ProInterestSurface };
    }
  /** The Pro row's email form opened. The start of the signup funnel. */
  | {
      name: "pro_signup_open";
      params: { rounds_played: ProRoundsBucket };
    }
  /** The Pro email form was sent, and whether the server saved it. Never the address. An address the form refuses is not sent and not counted. */
  | {
      name: "pro_signup_submit";
      params: { ok: boolean };
    }
  /** A piece reached the board during a rebuild, and how. Never the piece or the square. Experiment E6. */
  | {
      name: "piece_place";
      params: { method: PlaceMethod; device: InputDevice };
    }
  /** A palette piece was selected for tap to place, at most once per round. Experiment E6. */
  | {
      name: "tap_to_place_select";
      params: { device: InputDevice };
    }
  /** The visitor switched theme with the header toggle. Only a manual choice sends it; a system change does not. */
  | {
      name: "theme_change";
      params: { from: ThemeName; to: ThemeName; theme_source: "manual" };
    }
  /** Once per session: the theme on screen, whether the visitor chose it, and what their system prefers. */
  | {
      name: "theme_view";
      params: { theme: ThemeName; theme_source: ThemeSourceName; system_theme: ThemeName };
    };

export type ThemeName = "light" | "dark";
export type ThemeSourceName = "system" | "manual";

/** The device's main pointer: a finger on a touch screen, or a mouse or trackpad. Never the device itself. */
export type InputDevice = "touch" | "pointer";

export function inputDevice(): InputDevice {
  return typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches ? "touch" : "pointer";
}

/** Where the Pro interest row sits. `surface`, never `source`, as above. */
export type ProInterestSurface = "dashboard";

/** Where a reminder button sits: under the result screen's tomorrow line, on the dashboard, or on /daily. */
export type ReminderSurface = "result" | "dashboard" | "daily";

/** Where a backup-interest press came from, when not the home record tools: the save line on the result screen. */
export type BackupInterestSurface = "result_screen";

/** Whether an intro event belongs to the first-visit play or to a replay. */
export type IntroPlay = "first" | "replay";

export type LearnSearchSurface = "hub" | "server";

export type ShareMethod = "native" | "download" | "copy_image" | "copy" | "post";

export type ShareParams = { method: Exclude<ShareMethod, "post"> } | { method: "post"; network: ShareNetwork };

/** The daily result shared as text with its link: the phone's share sheet, or the clipboard. */
export type DailyShareParams = { method: "native" | "copy_text"; board_type: "daily" };

/** Where a share dialog opens, and the event it reports under: each surface keeps its own name, so neither one's counts need a custom dimension to read apart. */
export const SHARE_EVENTS = { dashboard: "lab_dashboard_share", result: "result_share" } as const satisfies Record<string, FunnelEvent["name"]>;

export type ShareSurface = keyof typeof SHARE_EVENTS;

/** Sends one event to GA4 and PostHog under the same name and parameters, so both keep the contract above. */
export function trackEvent(event: FunnelEvent): void {
  if (typeof window === "undefined") return;
  if (typeof window.gtag === "function") window.gtag("event", event.name, event.params);
  capturePostHog(event.name, event.params);
}

/** Keeps the player's result view on every later GA4 and PostHog event, so reports can split any event by it. */
export function rememberResultView(resultView: ResultView): void {
  if (typeof window === "undefined") return;
  if (typeof window.gtag === "function") window.gtag("set", "user_properties", { result_view: resultView });
  registerPostHog({ result_view: resultView });
}
