/** @jest-environment node */
import { TRANSLATED_GUIDE_LOCALES, isIndexedGuideLocale } from "@/lib/seo/learn/translatedGuides";

describe("which translated guide locales are indexed", () => {
  it("lists none, since the translated guides are retired", () => {
    expect(TRANSLATED_GUIDE_LOCALES).toEqual([]);
    expect(isIndexedGuideLocale("de")).toBe(false);
  });

  it("indexes exactly the locales a config turns on, whichever approval it waits on", () => {
    const config = {
      ru: { indexed: false },
      de: { indexed: true, after: "native-read" },
      fr: { indexed: true, after: "adsense-approval" },
    } as const;

    expect(["ru", "pt-BR", "fr", "de", "es", "it"].map((locale) => [locale, isIndexedGuideLocale(locale, config)])).toEqual([
      ["ru", false],
      ["pt-BR", false],
      ["fr", true],
      ["de", true],
      ["es", false],
      ["it", false],
    ]);
  });
});
