import { PRACTICE_PATH } from "@/lib/data/practicePath";
import { RECALL_DATA, RECALL_PATH } from "@/lib/data/recall";
import sitemap from "@/app/sitemap";
import { ARTICLES, ARTICLES_LAST_UPDATED } from "@/lib/articles";
import { CHANGELOG_ENTRIES } from "@/lib/changelog";
import { EN_LEARN_PAGES as LEARN_PAGES } from "@/lib/seo/learn";
import { PRIVACY_LAST_UPDATED } from "@/lib/seo/privacyPolicy";
import { LOCALES } from "@/i18n/routing";
import { robotsFor } from "@/lib/seo/englishOnly";

jest.mock("@/lib/articles/translatedLocales");

describe("sitemap", () => {
  it("includes static routes, learn article URLs, and the learn hub timestamp", async () => {
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);
    const learnHubEntry = entries.find(
      (entry) => entry.url === "https://thememorychess.com/learn",
    );

    for (const page of LEARN_PAGES) {
      expect(urls).toContain(`https://thememorychess.com/learn/${page.meta.slug}`);
    }
    expect(urls).toContain("https://thememorychess.com/changelog");
    expect(urls).toContain("https://thememorychess.com/privacy");
    const newestGuide = Math.max(...LEARN_PAGES.map((page) => new Date(page.meta.updatedAt).getTime()));
    expect(new Date(learnHubEntry?.lastModified ?? 0).getTime()).toBe(newestGuide);
  });

  it("gives every localized entry an x-default alternate at the English URL", async () => {
    const entries = await sitemap();
    const game = entries.filter((entry) => /\/game$/.test(entry.url));

    expect(game).toHaveLength(LOCALES.length);
    for (const entry of game) {
      expect(entry.alternates?.languages?.["x-default"]).toBe("https://thememorychess.com/game");
    }
    for (const entry of entries.filter((e) => e.alternates)) {
      expect(Object.keys(entry.alternates?.languages ?? {})).toContain("x-default");
    }
  });

  it("dates every entry, and none of them in the future", async () => {
    // The dates used to come from each source file's mtime, which a fresh
    // clone rewrites: on a deployment every page claimed to have changed at
    // the moment of the build. They are stated now, so what is worth checking
    // is that each one is real and none has been typed with a later year than
    // the day it was written.
    const entries = await sitemap();
    const now = Date.now();

    for (const entry of entries) {
      const stamped = new Date(entry.lastModified ?? NaN);

      expect(Number.isNaN(stamped.getTime())).toBe(false);
      expect(stamped.getTime()).toBeLessThanOrEqual(now);
    }
  });

  it("takes the changelog's date from the changelog itself", async () => {
    // Publishing an entry is the change, so this one needs no upkeep.
    const { LATEST_CHANGELOG_ENTRY } = await import("@/lib/changelog");
    const entries = await sitemap();
    const changelogEntry = entries.find(
      (entry) => entry.url === "https://thememorychess.com/changelog",
    );

    expect(new Date(changelogEntry?.lastModified ?? 0).toISOString()).toBe(
      new Date(LATEST_CHANGELOG_ENTRY.publishedAt).toISOString(),
    );
  });

  it("dates no page earlier than the newest changelog entry that links to it", async () => {
    // A stated date has to be moved by hand, so this catches the one that was
    // forgotten. Sitemap dates name a day, so days are compared, not moments.
    // /data is dated by the last day its figures cover, which the entry that
    // launched it follows by design. The practice piece keeps the day it was
    // published, because the entry that announced it a week later changed nothing on it.
    const datedByThemselves: readonly string[] = [RECALL_PATH, PRACTICE_PATH];
    const dayOf = (date: string | Date) => new Date(date).toISOString().slice(0, 10);
    const listedDay = new Map((await sitemap()).map((entry) => [entry.url, dayOf(entry.lastModified ?? "")]));
    const stale = CHANGELOG_ENTRIES.flatMap((entry) =>
      entry.groups
        .flatMap((group) => group.changes ?? [])
        .flatMap((change) => (typeof change === "string" ? [] : change.segments))
        .flatMap((segment) => {
          if (typeof segment === "string" || datedByThemselves.includes(segment.href)) return [];
          const listed = listedDay.get(`https://thememorychess.com${segment.href}`);
          const changed = dayOf(entry.publishedAt);
          return listed && listed < changed ? [`${segment.href} is dated ${listed}, but ${entry.version} changed it on ${changed}`] : [];
        }),
    );

    expect(stale).toEqual([]);
  });

  it("dates the privacy page with the date the page itself prints", async () => {
    const entries = await sitemap();
    const privacyEntry = entries.find((entry) => entry.url === "https://thememorychess.com/privacy");

    expect(new Date(privacyEntry?.lastModified ?? 0).toISOString()).toBe(new Date(PRIVACY_LAST_UPDATED).toISOString());
  });

  it("lists the English-only pages once, not once per locale", async () => {
    // /about and /terms serve identical English text on every locale prefix.
    // Announcing 24 copies of each would be a duplicate-content signal, the
    // same reasoning already applied to /privacy.
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);

    for (const path of ["/about", "/terms", "/privacy"]) {
      expect(
        urls.filter((url) => url.endsWith(path)),
      ).toEqual([`https://thememorychess.com${path}`]);
    }
  });

  it("lists the leaderboard once, in English, with no translated URL or alternates", async () => {
    const entries = await sitemap();
    const leaderboard = entries.filter((entry) => /\/leaderboard$/.test(entry.url));

    expect(leaderboard.map((entry) => entry.url)).toEqual(["https://thememorychess.com/leaderboard"]);
    expect(leaderboard[0].alternates).toBeUndefined();
    for (const entry of entries) {
      expect(Object.values(entry.alternates?.languages ?? {}).some((href) => /leaderboard/.test(String(href)))).toBe(false);
    }
  });

  it("lists the daily board once, in English, and keeps its translations out of search", async () => {
    const daily = (await sitemap()).filter((entry) => /\/daily$/.test(entry.url));

    expect(daily.map((entry) => [entry.url, entry.alternates])).toEqual([["https://thememorychess.com/daily", undefined]]);
    expect(robotsFor("/daily", "de")).toMatchObject({ index: false, follow: true });
    expect(robotsFor("/daily", "en")).toBeUndefined();
  });

  it("lists the recall data page once, in English, dated by the last day its data covers, and keeps translations out of search", async () => {
    const data = (await sitemap()).filter((entry) => /\/data$/.test(entry.url));

    expect(data.map((entry) => [entry.url, entry.alternates])).toEqual([["https://thememorychess.com/data", undefined]]);
    expect(data[0].lastModified).toEqual(new Date(`${RECALL_DATA.end}T00:00:00.000Z`));
    expect(robotsFor("/data", "de")).toMatchObject({ index: false, follow: true });
    expect(robotsFor("/data", "en")).toBeUndefined();
  });

  it("lists the contact page once, in English, and keeps its translations out of search", async () => {
    const contact = (await sitemap()).filter((entry) => /\/contact-us$/.test(entry.url));

    expect(contact.map((entry) => entry.url)).toEqual(["https://thememorychess.com/contact-us"]);
    expect(contact[0].alternates).toBeUndefined();
    expect(robotsFor("/contact-us", "de")).toMatchObject({ index: false, follow: true });
    expect(robotsFor("/contact-us", "en")).toBeUndefined();
    expect(robotsFor("/leaderboard", "de")).toMatchObject({ index: false });
  });

  it("lists the articles hub and every article once, with no alternates", async () => {
    const entries = await sitemap();
    const hub = entries.filter((entry) => entry.url === "https://thememorychess.com/articles");

    expect(hub).toHaveLength(1);
    expect(hub[0].alternates).toBeUndefined();
    expect(new Date(hub[0].lastModified ?? 0).toISOString()).toBe(new Date(ARTICLES_LAST_UPDATED).toISOString());

    for (const article of ARTICLES) {
      const matches = entries.filter((entry) => entry.url === `https://thememorychess.com/articles/${article.slug}`);

      expect(matches).toHaveLength(1);
      expect(matches[0].alternates).toBeUndefined();
      expect(new Date(matches[0].lastModified ?? 0).toISOString()).toBe(new Date(article.updatedAt).toISOString());
    }
  });

  it("offers search no translated article, in a URL or in an alternate", async () => {
    const entries = await sitemap();
    const articleUrls = entries.map((entry) => entry.url).filter((url) => /\/articles(\/|$)/.test(url));

    expect(articleUrls).toHaveLength(ARTICLES.length + 1);
    for (const url of articleUrls) {
      expect(url).toMatch(/^https:\/\/thememorychess\.com\/articles(\/[a-z0-9-]+)?$/);
    }
    for (const entry of entries) {
      expect(Object.values(entry.alternates?.languages ?? {}).some((href) => /\/articles/.test(String(href)))).toBe(false);
    }
  });

  it("leaves the progress dashboard out, since its figures live only in the visitor's browser", async () => {
    const entries = await sitemap();

    expect(entries.filter((entry) => entry.url.includes("/dashboard"))).toEqual([]);
    expect(entries.some((entry) => entry.url.includes("/leaderboard"))).toBe(true);
  });
});
