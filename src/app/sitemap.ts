import type { MetadataRoute } from "next";
import { ARTICLES, ARTICLES_LAST_UPDATED } from "@/lib/articles/registry";
import { ARTICLES_PATH, articlePath } from "@/lib/articles/paths";
import { LATEST_CHANGELOG_ENTRY } from "@/lib/changelog";
import { BLINDFOLD_PIECE_PATH, BLINDFOLD_PIECE_PUBLISHED_AT } from "@/lib/data/blindfoldPiecePath";
import { PRACTICE_PATH, PRACTICE_PUBLISHED_AT } from "@/lib/data/practicePath";
import { RECALL_DATA, RECALL_PATH } from "@/lib/data/recall";
import { EN_LEARN_PAGES, LEARN_LAST_UPDATED } from "@/lib/seo/learn";
import { BLINDFOLD_PATH } from "@/lib/seo/blindfold/copy";
import { DEFAULT_LOCALE } from "@/i18n/routing";
import { localizedPath } from "@/lib/seo/alternates";
import { indexedLocalesOf } from "@/lib/seo/englishOnly";
import { PRIVACY_LAST_UPDATED } from "@/lib/seo/privacyPolicy";
import { TERMS_LAST_UPDATED } from "@/lib/seo/termsOfService";

const SITE_URL = "https://thememorychess.com";

type SitemapEntryConfig = {
  path: string;
  /**
   * When this page's content last meaningfully changed, as an ISO date.
   *
   * Stated rather than derived. It was read from the source file's mtime,
   * which is right on a working copy and wrong everywhere it matters: a
   * deployment builds from a fresh clone, and a checkout stamps every file
   * with the time it was written, so every page claimed to have changed at
   * the moment of the deploy -- and again at the next one, whether or not
   * anything about it had changed. A date that always says "just now" is one
   * a crawler learns to disregard.
   *
   * A file's own history is not much better: it moves for a renamed variable
   * or a padding class as readily as for a rewrite. Nobody but the author
   * knows which edits a reader would care about, so the author says.
   *
   * Update these when the page's content changes, the same discipline the
   * changelog and the learn articles already keep. A date left too long is a
   * page crawled a little less often; there is no other cost, and none of the
   * dishonesty of a date that moves on its own.
   */
  lastModified: string;
  changeFrequency: NonNullable<
    MetadataRoute.Sitemap[number]["changeFrequency"]
  >;
  priority: number;
};

const SITEMAP_ENTRIES: SitemapEntryConfig[] = [
  {
    path: "/",
    lastModified: "2026-11-08T00:00:00.000Z",
    changeFrequency: "weekly",
    priority: 1.0,
  },
  {
    path: "/game",
    lastModified: "2026-10-25T00:00:00.000Z",
    changeFrequency: "weekly",
    priority: 0.9,
  },
  {
    path: BLINDFOLD_PATH,
    lastModified: "2026-10-26T00:00:00.000Z",
    changeFrequency: "monthly",
    priority: 0.8,
  },
  {
    path: "/daily",
    lastModified: "2026-10-25T00:00:00.000Z",
    changeFrequency: "daily",
    priority: 0.8,
  },
  {
    path: "/leaderboard",
    lastModified: "2026-10-25T00:00:00.000Z",
    changeFrequency: "daily",
    priority: 0.8,
  },
  {
    path: RECALL_PATH,
    lastModified: `${RECALL_DATA.end}T00:00:00.000Z`,
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    path: PRACTICE_PATH,
    lastModified: `${PRACTICE_PUBLISHED_AT}T00:00:00.000Z`,
    changeFrequency: "yearly",
    priority: 0.7,
  },
  {
    path: BLINDFOLD_PIECE_PATH,
    lastModified: `${BLINDFOLD_PIECE_PUBLISHED_AT}T00:00:00.000Z`,
    changeFrequency: "yearly",
    priority: 0.7,
  },
  {
    path: "/contact-us",
    lastModified: "2026-08-28T00:00:00.000Z",
    changeFrequency: "monthly",
    priority: 0.5,
  },
  {
    path: "/changelog",
    lastModified: LATEST_CHANGELOG_ENTRY.publishedAt,
    changeFrequency: "monthly",
    priority: 0.6,
  },
  {
    path: "/privacy",
    lastModified: PRIVACY_LAST_UPDATED,
    changeFrequency: "yearly",
    priority: 0.4,
  },
  {
    path: "/about",
    lastModified: "2026-12-18T00:00:00.000+08:00",
    changeFrequency: "monthly",
    priority: 0.5,
  },
  {
    path: "/terms",
    lastModified: TERMS_LAST_UPDATED,
    changeFrequency: "yearly",
    priority: 0.3,
  },
  {
    path: "/learn",
    lastModified: LEARN_LAST_UPDATED,
    changeFrequency: "weekly",
    priority: 0.8,
  },
  ...EN_LEARN_PAGES.map((page) => ({
    path: `/learn/${page.meta.slug}`,
    lastModified: page.meta.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  })),
  {
    path: ARTICLES_PATH,
    lastModified: ARTICLES_LAST_UPDATED,
    changeFrequency: "weekly",
    priority: 0.8,
  },
  ...ARTICLES.map((article) => ({
    path: articlePath(article.slug),
    lastModified: article.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  })),
];

function alternatesFor(routePath: string, locales: readonly string[]) {
  return {
    languages: {
      ...Object.fromEntries(
        locales.map((locale) => [
          locale,
          `${SITE_URL}${localizedPath(routePath, locale)}`,
        ]),
      ),
      "x-default": `${SITE_URL}${localizedPath(routePath, DEFAULT_LOCALE)}`,
    },
  };
}

function entryFor(
  entry: SitemapEntryConfig,
  locale: string,
): MetadataRoute.Sitemap[number] {
  return {
    url: `${SITE_URL}${localizedPath(entry.path, locale)}`,
    lastModified: new Date(entry.lastModified),
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_ENTRIES.flatMap((entry) => {
    const locales = indexedLocalesOf(entry.path);
    if (locales.length === 1) return [entryFor(entry, DEFAULT_LOCALE)];
    return locales.map((locale) => ({ ...entryFor(entry, locale), alternates: alternatesFor(entry.path, locales) }));
  });
}
