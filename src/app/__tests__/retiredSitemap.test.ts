/** @jest-environment node */
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { GET } from "@/app/retired-sitemap.xml/route";
import { retiredUrls } from "@/lib/seo/retiredUrls";
import { robotsFor, unprefixedPath } from "@/lib/seo/englishOnly";

const urls = () => retiredUrls().map(({ url }) => url);

describe("retired sitemap", () => {
  it("lists the translated Learn URLs Google indexed in August, including retired guides", () => {
    expect(urls()).toContain("https://thememorychess.com/de/learn/chess-memory-training");
    expect(urls()).toContain("https://thememorychess.com/ja/learn");
    expect(urls()).toContain("https://thememorychess.com/it/learn/working-memory-exercises-for-chess");
    expect(urls()).toContain("https://thememorychess.com/ru/changelog");
    expect(urls()).toContain("https://thememorychess.com/ru/leaderboard");
  });

  it("lists the translated daily board and contact page in all 23 locales", () => {
    const retired = urls();

    expect(retired.filter((url) => url.endsWith("/daily"))).toHaveLength(23);
    expect(retired.filter((url) => url.endsWith("/contact-us"))).toHaveLength(23);
    expect(retired).toContain("https://thememorychess.com/de/daily");
    expect(retired).toContain("https://thememorychess.com/zh-TW/contact-us");
  });

  it("leaves out guides published after Google's last crawl, which it never indexed in translation", () => {
    expect(urls()).not.toContain("https://thememorychess.com/de/learn/memory-chess-vs-darksquares");
  });

  it("leaves out the data page, which no record shows indexed in translation", () => {
    expect(urls().some((url) => url.endsWith("/data"))).toBe(false);
  });

  it("lists no URL the main sitemap offers, and no English URL", async () => {
    const live = new Set((await sitemap()).map((entry) => entry.url));

    for (const url of urls()) {
      expect(live.has(url)).toBe(false);
      expect(url).toMatch(/^https:\/\/thememorychess\.com\/[a-z]{2}(-[A-Z]{2})?\//);
    }
  });

  it("lists only URLs that are not indexable in their locale", () => {
    for (const url of urls()) {
      const pathname = new URL(url).pathname;
      const locale = pathname.split("/")[1];
      expect(robotsFor(unprefixedPath(pathname), locale)).toMatchObject({ index: false });
    }
  });

  it("serves the list as XML, each URL dated the day it stopped being indexable", async () => {
    const response = GET();
    const xml = await response.text();

    expect(response.headers.get("Content-Type")).toContain("application/xml");
    expect(xml.match(/<url>/g)).toHaveLength(retiredUrls().length);
    expect(xml).toContain("<url><loc>https://thememorychess.com/de/learn</loc><lastmod>2026-09-15</lastmod></url>");
    expect(xml).toContain("<url><loc>https://thememorychess.com/de/daily</loc><lastmod>2026-10-28</lastmod></url>");
    expect(xml).toContain("<url><loc>https://thememorychess.com/fr/contact-us</loc><lastmod>2026-10-28</lastmod></url>");
  });

  it("is advertised in robots.txt beside the main sitemap", () => {
    expect(robots().sitemap).toEqual([
      "https://thememorychess.com/sitemap.xml",
      "https://thememorychess.com/retired-sitemap.xml",
    ]);
  });
});
