/** @jest-environment node */
import { NextRequest } from "next/server";
import { LOCALES, DEFAULT_LOCALE } from "@/i18n/routing";
import { ARTICLE_SLUGS } from "@/lib/articles";
import { TRANSLATED_GUIDE_SLUGS } from "@/lib/seo/learn/translatedGuides";

jest.mock("next-intl/middleware", () => ({
  __esModule: true,
  default: () => () => new Response(null, { status: 200 }),
}));

import middleware from "@/middleware";

const SITE = "https://thememorychess.com";
const OTHER_LOCALES = LOCALES.filter((locale) => locale !== DEFAULT_LOCALE);
const answerOf = (path: string) => {
  const response = middleware(new NextRequest(`${SITE}${path}`));
  return [response.status, response.headers.get("location")];
};

describe("the retired translations of articles and guides", () => {
  it("send every translated article list and article to its English URL for good", () => {
    const paths = ["/articles", ...ARTICLE_SLUGS.map((slug) => `/articles/${slug}`)];

    for (const locale of OTHER_LOCALES) {
      for (const path of paths) expect([locale, path, ...answerOf(`/${locale}${path}`)]).toEqual([locale, path, 308, `${SITE}${path}`]);
    }
  });

  it("send every translated guide to its English URL for good", () => {
    for (const locale of OTHER_LOCALES) {
      for (const slug of TRANSLATED_GUIDE_SLUGS) {
        const path = `/learn/${slug}`;
        expect([locale, ...answerOf(`/${locale}${path}`)]).toEqual([locale, 308, `${SITE}${path}`]);
      }
    }
  });

  it("leave the translated home, game, daily board and trust pages where they are", () => {
    for (const path of ["/de", "/de/game", "/de/daily", "/de/about", "/de/privacy", "/de/terms"]) {
      expect([path, ...answerOf(path)]).toEqual([path, 200, null]);
    }
  });
});
