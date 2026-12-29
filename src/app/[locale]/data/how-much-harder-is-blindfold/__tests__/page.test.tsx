import type { AnchorHTMLAttributes } from "react";
import sitemap from "@/app/sitemap";
import { RecallNotes } from "@/components/data/RecallNotes";
import { BOTH_WAYS, MODE_ROWS } from "@/lib/data/blindfoldPiece";
import { BLINDFOLD_PIECE_PATH, BLINDFOLD_PIECE_PUBLISHED_AT } from "@/lib/data/blindfoldPiecePath";
import { RECALL_DATA } from "@/lib/data/recall";
import { isServedAtBareEnglishUrl, robotsFor } from "@/lib/seo/englishOnly";
import { render, screen, within } from "@/test-utils/intl";
import BlindfoldPiecePage, { generateMetadata } from "../page";

jest.mock("next-intl/server", () => ({ setRequestLocale: jest.fn() }));

jest.mock("@/i18n/navigation", () => ({
  Link: ({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) => <a href={href} {...props} />,
  usePathname: () => "/data/how-much-harder-is-blindfold",
  useRouter: () => ({ replace: jest.fn() }),
}));

const text = () => screen.getByRole("main").textContent ?? "";

it("prints the owner's three answers, each marked as theirs", () => {
  render(<BlindfoldPiecePage />);

  const answers = Array.from(document.querySelectorAll("[data-owner-words]"), (node) => node.textContent);
  expect(answers).toEqual([
    "Bing ChengI added blindfold rounds because I realized there is another way to train your visualization memory, aside from looking at the board. It could be getting familiar with how professionals talk about and narrate the pieces on the board. King at e4 is Ke4, something like that. Because of that, you can name the pieces and understand how the game is moving. People who play blindfold chess usually only hear the moves, rather than seeing the board, so this is more realistic. That’s why I did it.",
    "Bing ChengI tried both methods: picturing the board, and remembering the words.",
    "Bing ChengCurrently I can do about 3 to 4 pieces, because I’m not too familiar with the technical terms yet.",
  ]);
});

it("says what the owner wrote and what AI drafted, under a byline", () => {
  render(<BlindfoldPiecePage />);

  expect(within(screen.getByRole("main")).getByRole("link", { name: "Bing Cheng" })).toHaveAttribute("href", "/about");
  expect(document.querySelector("[data-authorship-note]")).toHaveTextContent(
    "The three parts marked “Bing Cheng” are my own answers, with the spelling and grammar tidied. AI drafted the rest from our play data, and I approved it.",
  );
});

it("draws both ways to scale for each number of pieces, naming each bar for screen readers", () => {
  render(<BlindfoldPiecePage />);

  const chart = screen.getByRole("figure", { name: "Average accuracy with 10 seconds to look" });
  const rows = within(chart).getAllByRole("listitem");
  expect(rows.map((row) => row.textContent)).toEqual([
    "2 piecesSees the board: 84.7%169 playersBlindfold: 83.6%27 players",
    "3 piecesSees the board: 79.3%250 playersBlindfold: 72.4%23 players",
    "4 piecesSees the board: 64.5%461 playersBlindfold: 48.5%19 players",
    "6 piecesSees the board: 45.3%840 playersBlindfold: 21.6%39 players",
  ]);
  expect(Array.from(rows[2].querySelectorAll("i"), (bar) => bar.style.width)).toEqual(["64.5%", "48.5%"]);
});

it("quotes the figures the chart draws", () => {
  render(<BlindfoldPiecePage />);

  const [, three, four, six] = MODE_ROWS;
  const gap = ({ board, blindfold }: (typeof MODE_ROWS)[number]) => Math.round(board.accuracy - blindfold.accuracy);
  expect(text()).toContain(`Then the gap grows: ${gap(three)} points with 3 pieces, ${gap(four)} with 4 and ${gap(six)} with 6.`);
  expect(text()).toContain(`${six.blindfold.zeroRounds} of the ${six.blindfold.rounds} blindfold rounds scored zero, about three in ten. With the board it was about one in ten.`);
  expect(Math.round((10 * six.blindfold.zeroRounds) / six.blindfold.rounds)).toBe(3);
  expect(Math.round((10 * six.board.zeroRounds) / six.board.rounds)).toBe(1);
  expect(text()).toContain(`The 4-piece blindfold figure comes from ${four.blindfold.players} players, against ${four.board.players} who saw the board.`);
  expect(generateMetadata().description).toContain("10 seconds to look");
  expect(generateMetadata().description).toContain(`${four.board.accuracy}%`);
  expect(generateMetadata().description).toContain(`${four.blindfold.accuracy}%`);
});

it("compares the players who tried both ways", () => {
  render(<BlindfoldPiecePage />);

  const { four, two } = BOTH_WAYS;
  expect(four).toEqual({ lower: 8, higher: 0, same: 0 });
  expect(text()).toContain("With 4 pieces, 8 players did, and all 8 scored lower blindfold.");
  expect(text()).toContain(`With 2 pieces, 13 did, over 35 blindfold rounds and 28 on the board: ${two.lower} scored lower, ${two.higher} scored higher and ${two.same} scored the same.`);
  expect(text()).toContain("The other sizes had fewer than 30 blindfold rounds from people who tried both, so we don’t compare them.");
});

it("shows no group smaller than the data page would, and says what it left out", () => {
  render(<BlindfoldPiecePage />);

  for (const { board, blindfold } of MODE_ROWS) {
    for (const group of [board, blindfold]) {
      expect(group.rounds).toBeGreaterThanOrEqual(RECALL_DATA.minRounds);
      expect(group.players).toBeGreaterThanOrEqual(RECALL_DATA.minPlayers);
    }
  }
  expect(text()).toContain("Rounds with 5 pieces are left out, because only 18 of them were blindfold.");
  expect(text()).toContain("each player counts once");
  expect(text()).toContain("a list of squares takes longer to read than a board takes to see");
  expect(text()).toContain("Someone who switched devices counts as two players.");
});

it("ends with an easy blindfold round, as the trainer page advises, and the data page", () => {
  render(<BlindfoldPiecePage />);

  expect(screen.getByRole("link", { name: "Try 3 pieces blindfold" })).toHaveAttribute(
    "href",
    "/game?pieceCount=3&memorizeTime=30&from=article_cta&mode=blindfold",
  );
  expect(text()).toContain("start with 3 pieces and 30 seconds, and add a piece after two perfect rounds in a row");
  expect(screen.getByRole("link", { name: "The data page" })).toHaveAttribute("href", "/data");
});

it("names the owner as the author in its structured data", () => {
  const { container } = render(<BlindfoldPiecePage />);

  const graph = JSON.parse(container.querySelector('script[type="application/ld+json"]')?.textContent ?? "{}")["@graph"];
  expect(graph[0]).toMatchObject({
    "@type": "Article",
    headline: "How much harder is a blindfold round?",
    datePublished: BLINDFOLD_PIECE_PUBLISHED_AT,
    author: { name: "Bing Cheng" },
  });
});

it("is one English page: indexed at its bare URL and listed once", async () => {
  expect(generateMetadata().alternates?.canonical).toBe(BLINDFOLD_PIECE_PATH);
  expect(robotsFor(BLINDFOLD_PIECE_PATH, "en")).toBeUndefined();
  expect(isServedAtBareEnglishUrl(BLINDFOLD_PIECE_PATH, "de")).toBe(true);

  const listed = (await sitemap()).filter((entry) => entry.url.includes(BLINDFOLD_PIECE_PATH));
  expect(listed.map((entry) => [entry.url, entry.alternates])).toEqual([[`https://thememorychess.com${BLINDFOLD_PIECE_PATH}`, undefined]]);
});

it("is linked from the data page at its bare URL in every locale", () => {
  render(<RecallNotes data={RECALL_DATA} />, { locale: "de" });

  const link = screen.getByRole("link", { name: /^How much harder is a blindfold round\?/ });
  expect(link).toHaveAttribute("href", BLINDFOLD_PIECE_PATH);
  expect(link).toHaveAttribute("hreflang", "en");
});
