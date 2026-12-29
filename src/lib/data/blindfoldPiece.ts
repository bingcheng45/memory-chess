import { BLINDFOLD_PIECE_PATH, BLINDFOLD_PIECE_PUBLISHED_AT } from "./blindfoldPiecePath";
import { pieceStructuredData } from "./pieceSchema";

export interface ModeGroup {
  /** The mean of each player's own average, so a player with many rounds counts once. */
  readonly accuracy: number;
  readonly players: number;
  readonly rounds: number;
  readonly zeroRounds: number;
}

export interface ModeRow {
  readonly pieces: number;
  readonly board: ModeGroup;
  readonly blindfold: ModeGroup;
}

/**
 * PostHog, rounds with 10 seconds to look from November 21 to December 24, 2026, read on December 25. A dated snapshot:
 * the text quotes it. Averages are per player because one player made almost half of the 2-piece board rounds.
 * Five pieces is left out: 18 blindfold rounds, under the 30 the data page asks of a group.
 */
export const MODE_ROWS: readonly [ModeRow, ModeRow, ModeRow, ModeRow] = [
  {
    pieces: 2,
    board: { accuracy: 84.7, players: 169, rounds: 2406, zeroRounds: 170 },
    blindfold: { accuracy: 83.6, players: 27, rounds: 49, zeroRounds: 7 },
  },
  {
    pieces: 3,
    board: { accuracy: 79.3, players: 250, rounds: 982, zeroRounds: 95 },
    blindfold: { accuracy: 72.4, players: 23, rounds: 50, zeroRounds: 7 },
  },
  {
    pieces: 4,
    board: { accuracy: 64.5, players: 461, rounds: 1973, zeroRounds: 169 },
    blindfold: { accuracy: 48.5, players: 19, rounds: 60, zeroRounds: 5 },
  },
  {
    pieces: 6,
    board: { accuracy: 45.3, players: 840, rounds: 2802, zeroRounds: 266 },
    blindfold: { accuracy: 21.6, players: 39, rounds: 48, zeroRounds: 15 },
  },
];

/** Players who did both at the same number of pieces in those days: how their blindfold average compared. */
export const BOTH_WAYS = {
  two: { lower: 3, higher: 3, same: 7 },
  four: { lower: 8, higher: 0, same: 0 },
} as const;

const [, , FOUR] = MODE_ROWS;

export const BLINDFOLD_PIECE_COPY = {
  title: "How much harder is a blindfold round?",
  description: `With 4 pieces and 10 seconds to look, Memory Chess players average ${FOUR.board.accuracy}% when they see the board and ${FOUR.blindfold.accuracy}% blindfold. What our play data shows, and what it doesn't.`,
} as const;

export const blindfoldPieceStructuredData = () =>
  pieceStructuredData({ path: BLINDFOLD_PIECE_PATH, publishedAt: BLINDFOLD_PIECE_PUBLISHED_AT, ...BLINDFOLD_PIECE_COPY });
