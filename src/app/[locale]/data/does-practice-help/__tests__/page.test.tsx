import type { AnchorHTMLAttributes } from "react";
import sitemap from "@/app/sitemap";
import { RecallNotes } from "@/components/data/RecallNotes";
import { FIRST_ROUNDS, SAME_PLAYERS } from "@/lib/data/practice";
import { PRACTICE_PATH } from "@/lib/data/practicePath";
import { RECALL_DATA } from "@/lib/data/recall";
import { isEnglishOnlyPath, isServedAtBareEnglishUrl, robotsFor } from "@/lib/seo/englishOnly";
import { render, screen, within } from "@/test-utils/intl";
import PracticePage, { generateMetadata } from "../page";

jest.mock("next-intl/server", () => ({ setRequestLocale: jest.fn() }));

jest.mock("@/i18n/navigation", () => ({
  Link: ({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) => <a href={href} {...props} />,
  usePathname: () => "/data/does-practice-help",
  useRouter: () => ({ replace: jest.fn() }),
}));

const main = () => screen.getByRole("main");

it("prints the owner's three answers, each marked as theirs", () => {
  render(<PracticePage />);

  const answers = Array.from(document.querySelectorAll("[data-owner-words]"), (node) => node.textContent);
  expect(answers).toEqual([
    "Bing ChengWhen I was making Memory Chess, there was one version, I recall, where I allowed both clicking and drag and drop. I was testing it with the new UI skin, the look was clean, and ten rounds went by very quickly as I tried to improve my score. That’s when it clicked.",
    "Bing ChengRight now, in the first two seconds, I usually look out for the key positions, such as the kings. Every board has kings, so let’s make sure we remember them.",
    "Bing ChengIf you just got zero, don’t give up. Just make the settings easy, and spend as much time as you need to memorize one piece at a time. Focus on the kings first, since we always show the kings.",
  ]);
});

it("says what the owner wrote and what AI drafted, under a byline", () => {
  render(<PracticePage />);

  expect(within(main()).getByRole("link", { name: "Bing Cheng" })).toHaveAttribute("href", "/about");
  expect(document.querySelector("[data-authorship-note]")).toHaveTextContent(
    "The three parts marked “Bing Cheng” are my own answers, with the spelling and grammar tidied. AI drafted the rest from our play data, and I approved it.",
  );
});

it("draws the accuracy bars to scale with their rounds", () => {
  render(<PracticePage />);

  const chart = screen.getByRole("figure", { name: "Average accuracy, by how many rounds a player has done" });
  const bars = within(chart).getAllByRole("listitem");
  expect(bars.map((bar) => bar.textContent)).toEqual(["First round44.4%840 rounds", "Rounds 2 to 555.7%1,016 rounds", "Round 6 on66.0%946 rounds"]);
  expect(bars.map((bar) => (bar.querySelector("i") as HTMLElement).style.width)).toEqual(["44.4%", "55.7%", "66%"]);
});

it("draws one mark per player in the ten-round group, and names each outcome", () => {
  render(<PracticePage />);

  const figure = screen.getByRole("figure", { name: "41 players, their first five rounds against their next five" });
  const marks = (outcome: string) => figure.querySelectorAll(`[data-outcome="${outcome}"]`).length;
  expect([marks("improved"), marks("worse"), marks("level")]).toEqual([29, 11, 1]);
  expect(within(figure).getAllByRole("listitem").map((item) => item.textContent)).toEqual(["29 improved", "11 got worse", "1 stayed level"]);
});

it("quotes the figures the charts draw", () => {
  render(<PracticePage />);

  const text = main().textContent ?? "";
  const [first, next, later] = FIRST_ROUNDS;
  expect(text).toContain(`${first.players} people played their first round`);
  expect(text).toContain(`They averaged ${first.accuracy}%, and ${first.zeroShare}% of them scored zero`);
  expect(generateMetadata().description).toContain(`${first.players} people averaged ${first.accuracy}%`);
  expect(generateMetadata().description).toContain(`the average is ${later.accuracy}%`);
  expect(text).toContain(`Rounds 2 to 5 average ${next.accuracy}%`);
  expect(text).toContain(`the average is ${later.accuracy}%, and only ${later.zeroShare}% of rounds score zero`);
  const { improved, worse, level } = SAME_PLAYERS;
  expect(text).toContain(`Of the ${improved + worse + level}, ${improved} improved, ${worse} got worse and ${level} stayed level`);
});

it("says how rounds were put in order, and never leans on the stored round count", () => {
  render(<PracticePage />);

  // The privacy policy keeps that count for one use only: learning how many players come back.
  expect(main()).toHaveTextContent("We put each visitor’s rounds in order, so “first” means the first one we saw in those days.");
  expect(main()).not.toHaveTextContent("didn’t record how many the player had done");
});

it("ends with an easy round and the data page", () => {
  render(<PracticePage />);

  expect(screen.getByRole("link", { name: "Try an easy round" })).toHaveAttribute("href", "/game?pieceCount=2&memorizeTime=10&from=article_cta");
  expect(screen.getByRole("link", { name: "The data page" })).toHaveAttribute("href", "/data");
});

it("names the owner as the author in its structured data", () => {
  const { container } = render(<PracticePage />);

  const graph = JSON.parse(container.querySelector('script[type="application/ld+json"]')?.textContent ?? "{}")["@graph"];
  expect(graph[0]).toMatchObject({
    "@type": "Article",
    headline: "Does practice help at Memory Chess?",
    datePublished: "2026-12-25",
    author: { name: "Bing Cheng" },
  });
});

it("is one English page: indexed at its bare URL and listed once", async () => {
  expect(generateMetadata().alternates?.canonical).toBe(PRACTICE_PATH);
  expect(robotsFor(PRACTICE_PATH, "en")).toBeUndefined();
  expect(isServedAtBareEnglishUrl(PRACTICE_PATH, "de")).toBe(true);
  expect(isEnglishOnlyPath("/data")).toBe(false);

  const listed = (await sitemap()).filter((entry) => entry.url.includes(PRACTICE_PATH));
  expect(listed.map((entry) => [entry.url, entry.alternates])).toEqual([[`https://thememorychess.com${PRACTICE_PATH}`, undefined]]);
});

it("is linked from the data page at its bare URL in every locale", () => {
  render(<RecallNotes data={RECALL_DATA} />, { locale: "de" });

  const link = screen.getByRole("link", { name: /^Does practice help at Memory Chess\?/ });
  expect(link).toHaveAttribute("href", PRACTICE_PATH);
  expect(link).toHaveAttribute("hreflang", "en");
});
