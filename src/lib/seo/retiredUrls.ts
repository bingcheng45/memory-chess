const SITE_URL = "https://thememorychess.com";

export const RETIRED_SITEMAP_PATH = "/retired-sitemap.xml";

type RetiredUrl = {
  readonly path: string;
  /** Google's last crawl, from Search Console's indexed pages list. */
  readonly lastCrawled: string;
  /** The day the URL began to redirect to English or serve noindex. */
  readonly changedAt: string;
};

/**
 * Translated URLs that are no longer indexable but that Google still had
 * indexed on 2026-12-25, because it has not crawled them since they changed.
 *
 * This sitemap lists them with a lastmod after that crawl, so Google fetches
 * each once and drops it. It held all 437 retired URLs from 2026-10-28, when
 * 309 translated guides were indexed. Google has dropped the rest, and listing
 * a dropped or never indexed URL only keeps it in Search Console's "Page with
 * redirect" and "Discovered - currently not indexed" reports.
 *
 * Remove a URL once Search Console no longer lists it as indexed. When none is
 * left, remove this file, its route and its robots.txt line.
 */
export const RETIRED_URLS: readonly RetiredUrl[] = [
  { path: "/da/learn/working-memory-exercises-for-chess", lastCrawled: "2026-09-09", changedAt: "2026-09-15" },
  { path: "/es/learn/how-to-analyze-chess-games-for-beginners", lastCrawled: "2026-08-29", changedAt: "2026-09-15" },
  { path: "/vi/learn/why-puzzle-rating-doesnt-transfer-to-games", lastCrawled: "2026-08-29", changedAt: "2026-09-15" },
  { path: "/de/daily", lastCrawled: "2026-10-22", changedAt: "2026-10-28" },
  { path: "/ro/contact-us", lastCrawled: "2026-09-07", changedAt: "2026-10-28" },
];

export function retiredSitemapXml(): string {
  const entries = RETIRED_URLS.map(
    ({ path, changedAt }) => `<url><loc>${SITE_URL}${path}</loc><lastmod>${changedAt}</lastmod></url>`,
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}
