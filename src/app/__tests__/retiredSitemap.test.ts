/** @jest-environment node */
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { GET } from "@/app/retired-sitemap.xml/route";
import { RETIRED_URLS } from "@/lib/seo/retiredUrls";
import { robotsFor, unprefixedPath } from "@/lib/seo/englishOnly";

describe("retired sitemap", () => {
  it("lists only the old copies Google still has indexed, each dated after its last crawl", async () => {
    const xml = await GET().text();

    expect(xml.match(/<url>.*<\/url>/g)).toEqual([
      "<url><loc>https://thememorychess.com/da/learn/working-memory-exercises-for-chess</loc><lastmod>2026-09-15</lastmod></url>",
      "<url><loc>https://thememorychess.com/es/learn/how-to-analyze-chess-games-for-beginners</loc><lastmod>2026-09-15</lastmod></url>",
      "<url><loc>https://thememorychess.com/vi/learn/why-puzzle-rating-doesnt-transfer-to-games</loc><lastmod>2026-09-15</lastmod></url>",
      "<url><loc>https://thememorychess.com/de/daily</loc><lastmod>2026-10-28</lastmod></url>",
      "<url><loc>https://thememorychess.com/ro/contact-us</loc><lastmod>2026-10-28</lastmod></url>",
    ]);
    for (const { lastCrawled, changedAt } of RETIRED_URLS) expect(changedAt > lastCrawled).toBe(true);
  });

  it("lists no URL the main sitemap offers", async () => {
    const live = new Set((await sitemap()).map((entry) => new URL(entry.url).pathname));

    for (const { path } of RETIRED_URLS) expect(live.has(path)).toBe(false);
  });

  it("lists only URLs that are not indexable in their locale", () => {
    for (const { path } of RETIRED_URLS) {
      expect(robotsFor(unprefixedPath(path), path.split("/")[1])).toMatchObject({ index: false });
    }
  });

  it("answers as XML", () => {
    expect(GET().headers.get("Content-Type")).toContain("application/xml");
  });

  it("is advertised in robots.txt beside the main sitemap", () => {
    expect(robots().sitemap).toEqual([
      "https://thememorychess.com/sitemap.xml",
      "https://thememorychess.com/retired-sitemap.xml",
    ]);
  });
});
