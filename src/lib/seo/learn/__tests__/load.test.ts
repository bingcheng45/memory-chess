/** @jest-environment node */
import { approvalHashOf, sourceHashOf } from "@/lib/articles/articleText";
import { findLearnPage } from "@/lib/seo/learn";
import GUIDE_CHROME from "@/lib/seo/learn/guideChrome";
import { textOf } from "@/lib/seo/learn/guideText";
import { loadGuide, type GuideSource } from "@/lib/seo/learn/load";
import { approvalNameOf } from "@/lib/seo/learn/translatedGuides";

jest.mock("@/lib/seo/learn/translatedGuides");
jest.mock("@/lib/seo/learn/servedGuides.json");

const BLINDFOLD = "blindfold-chess-training-for-beginners";
const TRANSLATED_H1 = "Blindschach lernen in vier Stufen";

function englishOf(slug: string) {
  const page = findLearnPage(slug);
  if (!page) throw new Error(`no guide ${slug}`);
  return textOf(page);
}

/** A reviewed translation made from today's English text, so an edit to the guide cannot break these tests. */
const reviewed =
  (pieces: string): GuideSource =>
  async (locale, unit) => {
    const english = unit === "chrome" ? GUIDE_CHROME : englishOf(unit);
    const guide = englishOf(BLINDFOLD);
    const text = unit === "chrome" ? { ...GUIDE_CHROME, pieces } : { ...guide, meta: { ...guide.meta, h1: TRANSLATED_H1 } };
    const content = { sourceHash: sourceHashOf(english), sameAsEnglish: [], text };
    return { ...content, approvedHash: approvalHashOf({ ...content, locale, name: approvalNameOf(unit) }) };
  };

const GERMAN = reviewed("{count, plural, one {# Figur} other {# Figuren}}");
const RUSSIAN = reviewed("{count, plural, one {# фигура} few {# фигуры} many {# фигур} other {# фигуры}}");

describe("loadGuide", () => {
  it("reads a German guide with German chrome and the English guide's rounds", async () => {
    const guide = await loadGuide(BLINDFOLD, "de", GERMAN);

    expect(guide?.locale).toBe("de");
    expect(guide?.page.meta.h1).toBe(TRANSLATED_H1);
    expect(guide?.page.meta.slug).toBe(BLINDFOLD);
    expect(guide?.page.primaryCta).toMatchObject({ pieceCount: 2, memorizeTime: 10, blindfold: true });
    expect(guide?.copy.pieces(2)).toBe("2 Figuren");
    expect(guide?.copy.pieces(1)).toBe("1 Figur");
  });

  it("names Russian counts with the Russian plural forms", async () => {
    const copy = (await loadGuide(BLINDFOLD, "ru", RUSSIAN))?.copy;

    expect([1, 2, 5, 21].map((count) => copy?.pieces(count))).toEqual(["1 фигура", "2 фигуры", "5 фигур", "21 фигура"]);
  });

  it("serves the English guide in English and no guide in a locale that has no translation", async () => {
    expect((await loadGuide(BLINDFOLD, "en"))?.page.meta.h1).toBe("How to learn blindfold chess in four stages, each with a pass mark");
    expect(await loadGuide(BLINDFOLD, "it")).toBeUndefined();
    expect(await loadGuide("chess-memory-training", "de")).toBeUndefined();
    expect(await loadGuide("no-such-guide", "en")).toBeUndefined();
  });

  it("refuses a translation made from another English text instead of serving it", async () => {
    const stale: GuideSource = async (locale, unit) => {
      const file = (await GERMAN(locale, unit)) as object;
      return unit === "chrome" ? file : { ...file, sourceHash: "0".repeat(64) };
    };

    await expect(loadGuide(BLINDFOLD, "de", stale)).rejects.toThrow(
      `Guide translation de/${BLINDFOLD} cannot be published: sourceHash is stale; not reviewed, the approval is for another text, article or locale`,
    );
  });
});
