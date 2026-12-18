/** @jest-environment node */
import nextConfig from "../../next.config";

const EVERY_PATH = "/:path*";

async function rules() {
  return (await nextConfig.headers?.()) ?? [];
}

async function headers(): Promise<Record<string, string>> {
  // The headers every path gets. The portal's own rule is read in its describe block below.
  return Object.fromEntries((await rules()).filter((rule) => rule.source === EVERY_PATH).flatMap((rule) => rule.headers.map(({ key, value }) => [key, value])));
}

describe("response headers", () => {
  it("apply to every path: pages, API routes and static assets alike", async () => {
    const every = (await rules()).filter((rule) => rule.source === EVERY_PATH);

    expect(every).toHaveLength(1);
    expect(every[0].headers.map(({ key }) => key)).toContain("X-Frame-Options");
  });

  it("let the piece images be cached for a day and served stale for a week, while the security headers still reach them", async () => {
    const all = await rules();
    const pieces = all.find((rule) => rule.source === "/pieces/:path*");

    expect(pieces?.headers).toEqual([{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }]);
    expect(all.filter((rule) => rule.source === EVERY_PATH || rule.source === "/pieces/:path*")).toHaveLength(2);
  });

  it("cache the round sounds like the piece images, so a returning player does not download them again", async () => {
    const sounds = (await rules()).find((rule) => rule.source === "/sounds/:path*");

    expect(sounds?.headers).toEqual([{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }]);
  });

  it("set the fixed security headers", async () => {
    const sent = await headers();

    expect(sent["X-Frame-Options"]).toBe("DENY");
    expect(sent["X-Content-Type-Options"]).toBe("nosniff");
    expect(sent["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(sent["Permissions-Policy"]).toBe("camera=(), microphone=(), geolocation=()");
    expect(sent["Strict-Transport-Security"]).toBe("max-age=63072000; includeSubDomains");
  });

  it("enforce only frame-ancestors, and report a full content security policy", async () => {
    const sent = await headers();

    expect(sent["Content-Security-Policy"]).toBe("frame-ancestors 'none'");
    expect(sent["Content-Security-Policy-Report-Only"]).toContain("default-src 'self'");
  });
});

describe("the portal build", () => {
  const portal = async () => (await rules()).find((rule) => rule.source === "/portal");
  const sentBy = async (rule: Awaited<ReturnType<typeof portal>>) => Object.fromEntries((rule?.headers ?? []).map(({ key, value }) => [key, value]));

  it("is the only path that may be framed, by any https site", async () => {
    const sent = await sentBy(await portal());

    expect(sent["Content-Security-Policy"]).toBe("frame-ancestors https:");
    expect(sent["Content-Security-Policy-Report-Only"]).toContain("frame-ancestors https:");
    expect(sent["X-Frame-Options"]).toBe("ALLOWALL");
  });

  it("leaves the every-path rule forbidding framing, which the gateway copies onto the pages it stores", async () => {
    const every = (await rules()).find((rule) => rule.source === EVERY_PATH);

    expect(every?.headers).toContainEqual({ key: "X-Frame-Options", value: "DENY" });
    expect(every?.headers).toContainEqual({ key: "Content-Security-Policy", value: "frame-ancestors 'none'" });
  });

  it("changes nothing else a visitor is protected by", async () => {
    expect(Object.keys(await sentBy(await portal())).sort()).toEqual(["Content-Security-Policy", "Content-Security-Policy-Report-Only", "X-Frame-Options"]);
  });
});

describe("the report-only content security policy", () => {
  async function directives() {
    const policy = (await headers())["Content-Security-Policy-Report-Only"];
    return Object.fromEntries(
      policy.split(";").map((part) => {
        const [name, ...sources] = part.trim().split(/\s+/);
        return [name, sources];
      }),
    ) as Record<string, string[]>;
  }

  it("names every directive it governs", async () => {
    expect(Object.keys(await directives()).sort()).toEqual(
      [
        "base-uri",
        "connect-src",
        "default-src",
        "font-src",
        "form-action",
        "frame-ancestors",
        "frame-src",
        "img-src",
        "object-src",
        "report-to",
        "report-uri",
        "script-src",
        "style-src",
      ].sort(),
    );
  });

  it("admits the scripts the site loads", async () => {
    expect((await directives())["script-src"]).toEqual(
      expect.arrayContaining([
        "'self'",
        "'unsafe-inline'",
        "https://*.googlesyndication.com",
        "https://www.googletagmanager.com",
        "https://analytics.ahrefs.com",
        "https://www.youtube.com",
      ]),
    );
  });

  it("admits Google Analytics collection at its apex host", async () => {
    expect((await directives())["connect-src"]).toContain("https://analytics.google.com");
  });

  it("frames only the YouTube players and forbids plugins", async () => {
    const policy = await directives();

    expect(policy["frame-src"]).toContain("https://www.youtube.com");
    expect(policy["frame-src"]).toContain("https://www.youtube-nocookie.com");
    expect(policy["object-src"]).toEqual(["'none'"]);
    expect(policy["frame-ancestors"]).toEqual(["'none'"]);
  });

  it("reports to this site's own endpoint, by report-uri and by report-to", async () => {
    const policy = (await headers())["Content-Security-Policy-Report-Only"];

    expect(policy).toContain("report-uri /api/csp-report");
    expect(policy).toContain("report-to csp-endpoint");
    expect(policy).not.toMatch(/https?:\/\/[^ ;]*(report|csp)/);
  });

  it("names the report-to group in a Reporting-Endpoints header that points at the same path", async () => {
    expect((await headers())["Reporting-Endpoints"]).toBe('csp-endpoint="/api/csp-report"');
  });

  it("leaves the enforced policy at frame-ancestors only", async () => {
    expect((await headers())["Content-Security-Policy"]).not.toContain("report");
  });
});
