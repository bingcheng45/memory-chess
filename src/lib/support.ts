/**
 * Where a player can chip in toward the game: a Ko-fi, Buy Me a Coffee or Stripe payment-link page. An empty value
 * draws nothing anywhere, so the site never shows a support link that goes nowhere. Paste the page's URL here to turn
 * the ask on.
 */
export const SUPPORT = { url: "" };

export const SUPPORT_PLACEMENTS = ["result", "dashboard", "footer"] as const;

/** Where the link sits. It becomes the element id, which GA4's outbound-click measurement reports as `link_id`. */
export type SupportPlacement = (typeof SUPPORT_PLACEMENTS)[number];

/** Finished rounds before the ask appears on the result and dashboard screens. About the median player: a first visit is never asked. */
export const SUPPORT_MIN_ROUNDS = 10;

export const isSupportAsk = (finishedRounds: number): boolean => SUPPORT.url !== "" && finishedRounds >= SUPPORT_MIN_ROUNDS;
