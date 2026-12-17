import { DEFAULT_LOCALE } from "@/i18n/routing";
import { amazonProductLink } from "./amazon";

export interface ShelfItem {
  readonly id: string;
  readonly title: string;
  readonly by: string;
  readonly why: string;
  readonly href: string;
}

export interface Shelf {
  readonly heading: string;
  readonly items: readonly [ShelfItem, ...ShelfItem[]];
}

/** Keyed by guide slug. Every `why` is unique across shelves, so no sentence repeats between guides. */
export const SHELVES: Readonly<Record<string, Shelf>> = {
  "chess-visualization-exercises": {
    heading: "Books and gear for visualization practice",
    items: [
      {
        id: "cognitive-chess",
        title: "Cognitive Chess",
        by: "Konstantin Chernyshov and Ian Harris",
        why: "Graded exercises for holding a position in your head, the same skill the four-minute check measures.",
        href: amazonProductLink("1949859444"),
      },
      {
        id: "think-like-a-grandmaster-kindle",
        title: "Think Like a Grandmaster (Kindle)",
        by: "Alexander Kotov",
        why: "The classic on listing candidate moves, which gives cover-and-move something to calculate.",
        href: amazonProductLink("B00PPH2Q8W"),
      },
      {
        id: "we-games-roll-up-set",
        title: "WE Games tournament chess set",
        by: "WE Games",
        why: "A cheap roll-up board for setting up a position by hand before you cover it.",
        href: amazonProductLink("B003DMITE6"),
      },
    ],
  },
  "blindfold-chess-training-for-beginners": {
    heading: "Reading for blindfold training",
    items: [
      {
        id: "blindfold-chess-hearst-knott",
        title: "Blindfold Chess: History, Psychology, Techniques, Champions",
        by: "Eliot Hearst and John Knott",
        why: "The standard reference on how strong players keep a whole game in mind. Pricey, so read it after the basics.",
        href: amazonProductLink("0786475269"),
      },
      {
        id: "1001-chess-exercises-for-beginners",
        title: "1001 Chess Exercises for Beginners",
        by: "Franco Masetti and Roberto Messa",
        why: "Short, easy puzzles you can try to solve from the diagram alone, then check.",
        href: amazonProductLink("9083553337"),
      },
      {
        id: "cognitive-chess-blindfold",
        title: "Cognitive Chess",
        by: "Konstantin Chernyshov and Ian Harris",
        why: "Exercises that build up to longer lines you see without a board in front of you.",
        href: amazonProductLink("1949859444"),
      },
    ],
  },
  "how-to-see-the-whole-board-in-chess": {
    heading: "Books for seeing the whole board",
    items: [
      {
        id: "chess-tactics-for-champions",
        title: "Chess Tactics for Champions",
        by: "Susan Polgar and Paul Truong",
        why: "Each tactic is a pattern of lines and forks, so it trains the habit of tracing lines to the edge.",
        href: amazonProductLink("081293671X"),
      },
      {
        id: "woodpecker-method",
        title: "Woodpecker Method",
        by: "Axel Smith and Hans Tikkanen",
        why: "Repeating the same positions until the pattern is instant, which is how the board stops hiding pieces.",
        href: amazonProductLink("1784830542"),
      },
    ],
  },
  "chess-calculation-exercises-for-beginners": {
    heading: "Books and gear for calculation practice",
    items: [
      {
        id: "think-like-a-grandmaster-calc",
        title: "Think Like a Grandmaster (Kindle)",
        by: "Alexander Kotov",
        why: "Teaches the tree of analysis, so your longer lines stay orderly instead of sprawling.",
        href: amazonProductLink("B00PPH2Q8W"),
      },
      {
        id: "woodpecker-method-calc",
        title: "Woodpecker Method",
        by: "Axel Smith and Hans Tikkanen",
        why: "Over a thousand tactics to calculate to the end, with a plan for repeating them.",
        href: amazonProductLink("1784830542"),
      },
      {
        id: "dgt-2010-clock",
        title: "DGT 2010 digital chess clock",
        by: "DGT",
        why: "Puts a time limit on a calculation drill, the same pressure you meet in a real game.",
        href: amazonProductLink("B0033Q44FA"),
      },
    ],
  },
};

/** English only: the product names and the reasons are not translated. */
export function shelfFor(slug: string, locale: string): Shelf | undefined {
  if (locale !== DEFAULT_LOCALE) return undefined;
  return Object.hasOwn(SHELVES, slug) ? SHELVES[slug] : undefined;
}
