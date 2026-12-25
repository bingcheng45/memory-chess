/**
 * NextRequest needs the Web Fetch globals (Request, Response, Headers),
 * which the default jsdom environment does not provide.
 *
 * @jest-environment node
 */
import { NextRequest } from "next/server";

// Records what the middleware hands to next-intl. `jest.mock` factories are
// hoisted above this declaration, so the name has to start with `mock` and the
// factory may only read it at call time, not while it is being built.
const mockForwarded: NextRequest[] = [];

jest.mock("next-intl/middleware", () => ({
  __esModule: true,
  default: () => (request: NextRequest) => {
    mockForwarded.push(request);
    return new Response(null, {
      status: 200,
      headers: { Link: '<https://thememorychess.com/de>; rel="alternate"; hreflang="de"' },
    });
  },
}));

jest.mock("@/lib/articles/translatedLocales");

import middleware from "@/middleware";

const GOOGLEBOT =
  "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const BROWSER =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36";

/** Runs the middleware and returns the request it forwarded to next-intl. */
function forwardedRequest(
  headers: Record<string, string>,
  cookie?: string,
): NextRequest {
  const request = new NextRequest("https://thememorychess.com/", {
    headers: new Headers(headers),
  });
  if (cookie) request.cookies.set("NEXT_LOCALE", cookie);

  middleware(request);

  expect(mockForwarded).toHaveLength(1);
  return mockForwarded[0];
}

function run(url: string, headers: Record<string, string> = {}, cookie?: string) {
  const request = new NextRequest(url, { headers: new Headers(headers) });
  if (cookie) request.cookies.set("NEXT_LOCALE", cookie);
  return middleware(request);
}

const PROBED_PATH_BY_PREFIX: Record<string, string> = { en: "/en", pt: "/pt-BR", zh: "/zh-CN" };

/** next-intl is asked about the prefix itself for /en, /pt and /zh redirects, and for no other. */
function expectedProbe(from: string): string[] {
  const probed = PROBED_PATH_BY_PREFIX[new URL(from).pathname.split("/")[1]];
  return probed ? [probed] : [];
}

beforeEach(() => {
  mockForwarded.length = 0;
});

describe("middleware on English-only routes", () => {
  it.each([
    ["https://thememorychess.com/de/changelog", "https://thememorychess.com/changelog"],
    ["https://thememorychess.com/ja/learn", "https://thememorychess.com/learn"],
    ["https://thememorychess.com/fr/data/does-practice-help", "https://thememorychess.com/data/does-practice-help"],
    ["https://thememorychess.com/fr/data/how-much-harder-is-blindfold", "https://thememorychess.com/data/how-much-harder-is-blindfold"],
    [
      "https://thememorychess.com/pt-BR/learn/chess-memory-training?ref=x",
      "https://thememorychess.com/learn/chess-memory-training?ref=x",
    ],
    ["https://thememorychess.com/en/changelog", "https://thememorychess.com/changelog"],
  ])("permanently redirects %s to the bare URL", (from, to) => {
    const response = run(from);

    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe(to);
    expect(mockForwarded.map((forwarded) => forwarded.nextUrl.pathname)).toEqual(expectedProbe(from));
  });

  it("sends a prefixed retired guide straight to the guide that absorbed it in one 308", () => {
    const response = run("https://thememorychess.com/it/learn/chess-board-vision-drills");

    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe(
      "https://thememorychess.com/learn/how-to-see-the-whole-board-in-chess",
    );
    expect(mockForwarded).toHaveLength(0);
  });

  it("leaves prefixed localized routes to next-intl", () => {
    run("https://thememorychess.com/de/game");
    run("https://thememorychess.com/de/learning");

    expect(mockForwarded).toHaveLength(2);
  });

  it.each(["about", "privacy", "terms"])("serves the translated trust page /de/%s itself", (page) => {
    const response = run(`https://thememorychess.com/de/${page}`);

    expect(response.status).not.toBe(308);
    expect(mockForwarded).toHaveLength(1);
  });

  it("answers the bare English URL of a translated trust page in English whatever the visitor prefers", () => {
    run(
      "https://thememorychess.com/privacy",
      { "accept-language": "de-DE,de;q=0.9", "user-agent": BROWSER },
      "de",
    );

    expect(mockForwarded).toHaveLength(1);
    expect(mockForwarded[0].headers.get("accept-language")).toBe("en");
    expect(mockForwarded[0].cookies.has("NEXT_LOCALE")).toBe(false);
  });

  it("negotiates a bare English-only route as English whatever the visitor prefers", () => {
    // A German cookie would otherwise send /about to /de/about, which
    // redirects back to /about.
    run(
      "https://thememorychess.com/learn/chess-memory-training",
      { "accept-language": "de-DE,de;q=0.9", "user-agent": BROWSER, "x-vercel-ip-country": "DE" },
      "de",
    );

    expect(mockForwarded).toHaveLength(1);
    expect(mockForwarded[0].headers.get("accept-language")).toBe("en");
    expect(mockForwarded[0].cookies.has("NEXT_LOCALE")).toBe(false);
  });
});

describe("middleware on articles, translated into German and not into French or Japanese", () => {
  it.each([
    ["https://thememorychess.com/fr/articles", "https://thememorychess.com/articles"],
    [
      "https://thememorychess.com/ja/articles/magnus-carlsen?ref=x",
      "https://thememorychess.com/articles/magnus-carlsen?ref=x",
    ],
    ["https://thememorychess.com/en/articles", "https://thememorychess.com/articles"],
    ["https://thememorychess.com/en/articles/magnus-carlsen", "https://thememorychess.com/articles/magnus-carlsen"],
  ])("permanently redirects %s to the English URL", (from, to) => {
    const response = run(from);

    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe(to);
    expect(mockForwarded.map((forwarded) => forwarded.nextUrl.pathname)).toEqual(expectedProbe(from));
  });

  it.each([
    "https://thememorychess.com/de/articles",
    "https://thememorychess.com/de/articles/magnus-carlsen?ref=x",
  ])("serves the translated %s through next-intl, untouched and without the hreflang Link header", (url) => {
    const response = run(url, { "accept-language": "fr-FR,fr;q=0.9", "user-agent": BROWSER }, "fr");

    expect(response.status).toBe(200);
    expect(response.headers.get("Link")).toBeNull();
    expect(mockForwarded).toHaveLength(1);
    expect(mockForwarded[0].nextUrl.pathname).toBe(new URL(url).pathname);
    expect(mockForwarded[0].headers.get("accept-language")).toBe("fr-FR,fr;q=0.9");
    expect(mockForwarded[0].cookies.get("NEXT_LOCALE")?.value).toBe("fr");
  });

  it.each([
    "https://thememorychess.com/articles",
    "https://thememorychess.com/articles/magnus-carlsen",
  ])("answers the bare %s in English even for a reader whose cookie and browser say German", (url) => {
    const response = run(
      url,
      { "accept-language": "de-DE,de;q=0.9", "user-agent": BROWSER, "x-vercel-ip-country": "DE" },
      "de",
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("Link")).toBeNull();
    expect(mockForwarded).toHaveLength(1);
    expect(mockForwarded[0].headers.get("accept-language")).toBe("en");
    expect(mockForwarded[0].cookies.has("NEXT_LOCALE")).toBe(false);
  });
});

describe("middleware on the retired settings page", () => {
  it.each([
    ["https://thememorychess.com/settings", "https://thememorychess.com/game"],
    ["https://thememorychess.com/en/settings", "https://thememorychess.com/game"],
    ["https://thememorychess.com/de/settings", "https://thememorychess.com/de/game"],
    ["https://thememorychess.com/pt-BR/settings/?ref=x", "https://thememorychess.com/pt-BR/game?ref=x"],
  ])("sends %s to the game in one 308", (from, to) => {
    const response = run(from, { "user-agent": BROWSER });

    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe(to);
    expect(mockForwarded.map((forwarded) => forwarded.nextUrl.pathname)).toEqual(expectedProbe(from));
  });
});

describe("middleware on a trailing slash", () => {
  it.each([
    ["https://thememorychess.com/fr/learn/?utm=1", "https://thememorychess.com/learn?utm=1"],
    ["https://thememorychess.com/de/changelog/", "https://thememorychess.com/changelog"],
    [
      "https://thememorychess.com/it/learn/chess-board-vision-drills/?utm=xyz",
      "https://thememorychess.com/learn/how-to-see-the-whole-board-in-chess?utm=xyz",
    ],
    ["https://thememorychess.com/learn/", "https://thememorychess.com/learn"],
    [
      "https://thememorychess.com/fr/articles/magnus-carlsen/",
      "https://thememorychess.com/articles/magnus-carlsen",
    ],
    ["https://thememorychess.com/en/articles/", "https://thememorychess.com/articles"],
    [
      "https://thememorychess.com/de/articles/magnus-carlsen/",
      "https://thememorychess.com/de/articles/magnus-carlsen",
    ],
    ["https://thememorychess.com/articles/", "https://thememorychess.com/articles"],
    ["https://thememorychess.com/de/game/", "https://thememorychess.com/de/game"],
  ])("sends %s to its canonical URL in one 308", (from, to) => {
    const response = middleware(new NextRequest(from, { headers: new Headers({ "user-agent": BROWSER }) }));

    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe(to);
    expect(mockForwarded.map((forwarded) => forwarded.nextUrl.pathname)).toEqual(expectedProbe(from));
  });

  it("leaves the root path to next-intl", () => {
    const response = middleware(
      new NextRequest("https://thememorychess.com/", { headers: new Headers({ "user-agent": GOOGLEBOT }) }),
    );

    expect(response.status).toBe(200);
    expect(mockForwarded).toHaveLength(1);
  });
});

describe("middleware on the English-indexed leaderboard", () => {
  it.each([
    "https://thememorychess.com/leaderboard",
    "https://thememorychess.com/de/leaderboard",
    "https://thememorychess.com/ja/leaderboard?player=ada",
  ])("serves %s through next-intl without the hreflang Link header", (url) => {
    const response = middleware(new NextRequest(url, { headers: new Headers({ "user-agent": BROWSER }) }));

    expect(mockForwarded).toHaveLength(1);
    expect(response.status).toBe(200);
    expect(response.headers.get("Link")).toBeNull();
  });

  it("keeps the Link header on routes indexed in every locale", () => {
    const response = middleware(
      new NextRequest("https://thememorychess.com/de/game", { headers: new Headers({ "user-agent": BROWSER }) }),
    );

    expect(response.headers.get("Link")).toContain('hreflang="de"');
  });
});

describe("middleware locale negotiation", () => {
  it("pins crawlers to the default locale so they get the URL they asked for", () => {
    // Googlebot crawls with varying Accept-Language values. Redirecting on that
    // header would make the canonical English home answer redirects instead of
    // content, so the header is overridden before next-intl negotiates.
    const forwarded = forwardedRequest({
      "accept-language": "hu-HU,hu;q=0.9",
      "user-agent": GOOGLEBOT,
    });

    expect(forwarded.headers.get("accept-language")).toBe("en");
  });

  it("does not let the country hint move a crawler either", () => {
    const forwarded = forwardedRequest({
      "user-agent": GOOGLEBOT,
      "x-vercel-ip-country": "DE",
    });

    expect(forwarded.headers.get("accept-language")).toBe("en");
  });

  describe.each([
    "Mediapartners-Google",
    "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X) Chrome/120.0 Mobile Safari/537.36 (compatible; Google-InspectionTool/1.0;)",
    "Mozilla/5.0 (compatible; Google-Site-Verification/1.0)",
    "Mozilla/5.0 (compatible; GoogleOther)",
  ])("a Google crawler without 'bot' in its name (%s)", (userAgent) => {
    it("is not moved by Accept-Language", () => {
      const forwarded = forwardedRequest({ "accept-language": "de-DE,de;q=0.9", "user-agent": userAgent });

      expect(forwarded.headers.get("accept-language")).toBe("en");
    });

    it("is not moved by the country hint", () => {
      const forwarded = forwardedRequest({ "user-agent": userAgent, "x-vercel-ip-country": "DE" });

      expect(forwarded.headers.get("accept-language")).toBe("en");
    });
  });

  it("still negotiates Accept-Language for real visitors", () => {
    const forwarded = forwardedRequest({
      "accept-language": "hu-HU,hu;q=0.9",
      "user-agent": BROWSER,
    });

    expect(forwarded.headers.get("accept-language")).toBe("hu-HU,hu;q=0.9");
  });

  it("falls back to the country hint when Accept-Language names no shipped locale", () => {
    const forwarded = forwardedRequest({
      "accept-language": "af-ZA,af;q=0.9",
      "user-agent": BROWSER,
      "x-vercel-ip-country": "DE",
    });

    expect(forwarded.headers.get("accept-language")).toBe("de");
  });

  it("leaves an explicit cookie choice alone for visitors", () => {
    const forwarded = forwardedRequest(
      {
        "accept-language": "af-ZA",
        "user-agent": BROWSER,
        "x-vercel-ip-country": "DE",
      },
      "ja",
    );

    expect(forwarded.headers.get("accept-language")).toBe("af-ZA");
  });

  it("leaves an explicit cookie choice alone for crawlers", () => {
    const forwarded = forwardedRequest(
      { "accept-language": "hu-HU", "user-agent": GOOGLEBOT },
      "ja",
    );

    expect(forwarded.headers.get("accept-language")).toBe("hu-HU");
  });
});

describe("middleware on text and markdown files", () => {
  it.each(["https://thememorychess.com/robots.txt", "https://thememorychess.com/llms.txt", "https://thememorychess.com/learn/guide.md"])(
    "passes %s through untouched, with no locale redirect, even for a German reader",
    (url) => {
      const response = run(url, { "user-agent": "GPTBot/1.2", "accept-language": "de" });

      expect(response.status).toBe(200);
      expect(response.headers.get("location")).toBeNull();
      expect(response.headers.get("x-middleware-next")).toBe("1");
      expect(mockForwarded).toHaveLength(0);
    },
  );

  it("counts an AI crawler's read on production without holding up the response", async () => {
    const fetchSpy = jest.spyOn(global, "fetch").mockResolvedValue(new Response(null, { status: 200 }));
    const waitUntil = jest.fn();
    process.env.SITE_ENV = "production";
    try {
      const request = new NextRequest("https://thememorychess.com/llms.txt", {
        headers: new Headers({ "user-agent": "GPTBot/1.2" }),
      });

      middleware(request, { waitUntil } as unknown as Parameters<typeof middleware>[1]);
      await Promise.all(waitUntil.mock.calls.map(([tracking]) => tracking));

      expect(waitUntil).toHaveBeenCalledTimes(1);
      expect(fetchSpy).toHaveBeenCalledWith("https://us.i.posthog.com/i/v0/e/", expect.objectContaining({ method: "POST" }));
      expect(JSON.parse(String(fetchSpy.mock.calls[0][1]?.body))).toMatchObject({
        event: "ai_crawler_visit",
        distinct_id: "ai-crawler:GPTBot",
        properties: { agent: "GPTBot", path: "/llms.txt", format: "llms", $process_person_profile: false },
      });
    } finally {
      delete process.env.SITE_ENV;
      fetchSpy.mockRestore();
    }
  });

  it("leaves a crawler's visit the gateway already counted alone", () => {
    const waitUntil = jest.fn();
    process.env.SITE_ENV = "production";
    try {
      const request = new NextRequest("https://thememorychess.com/game", {
        headers: new Headers({ "user-agent": "GPTBot/1.2", "x-agent-counted": "1" }),
      });

      middleware(request, { waitUntil } as unknown as Parameters<typeof middleware>[1]);

      expect(waitUntil).not.toHaveBeenCalled();
    } finally {
      delete process.env.SITE_ENV;
    }
  });

  it("sends nothing off production", () => {
    const waitUntil = jest.fn();
    delete process.env.SITE_ENV;

    middleware(new NextRequest("https://thememorychess.com/llms.txt"), { waitUntil } as unknown as Parameters<typeof middleware>[1]);

    expect(waitUntil).not.toHaveBeenCalled();
  });
});
