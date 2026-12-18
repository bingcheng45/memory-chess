import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/**
 * The paths src/middleware.ts does not run on, less `_next`, which Next
 * refuses to redirect from config.
 */
const SKIPPED_BY_MIDDLEWARE = "(?:api|_vercel).*|.*\\..*";

const GOOGLE_ADS = ["https://*.googlesyndication.com", "https://*.doubleclick.net", "https://*.adtrafficquality.google", "https://www.google.com"];
const GOOGLE_ANALYTICS = ["https://www.googletagmanager.com", "https://*.google-analytics.com", "https://analytics.google.com", "https://*.analytics.google.com"];
const AHREFS = "https://analytics.ahrefs.com";
const YOUTUBE = "https://www.youtube.com";
const YOUTUBE_NOCOOKIE = "https://www.youtube-nocookie.com";

const CSP_REPORT_PATH = "/api/csp-report";
const CSP_REPORT_GROUP = "csp-endpoint";

/**
 * 'unsafe-inline' stays in script-src because Next writes per-build inline
 * scripts into statically rendered pages, which hashes cannot follow and a
 * nonce would force to render on every request. img-src admits any https image
 * because Google's tags fetch pixels from country domains such as google.com.sg.
 */
const reportOnlyPolicy = (frameAncestors: string) => [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${[...GOOGLE_ADS, ...GOOGLE_ANALYTICS, AHREFS, YOUTUBE].join(" ")}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${[...GOOGLE_ADS, ...GOOGLE_ANALYTICS, AHREFS].join(" ")}`,
  `frame-src ${[...GOOGLE_ADS, YOUTUBE, YOUTUBE_NOCOOKIE].join(" ")}`,
  `frame-ancestors ${frameAncestors}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  `report-uri ${CSP_REPORT_PATH}`,
  `report-to ${CSP_REPORT_GROUP}`,
].join("; ");

const REPORT_ONLY_POLICY = reportOnlyPolicy("'none'");

/**
 * The game portals' build, the one path a page on another site may frame. Every other path stays unframeable.
 * Any https site may frame it, because each portal serves its games from its own domains and a list of them
 * would block the next portal; the page holds no account, form or setting a framing site could trick a player into.
 * A browser obeys frame-ancestors over X-Frame-Options when both are sent, and the gateway serves this
 * path from the app, never from its stored pages (scripts/cf-static-page-cache.mjs), so these headers reach the player.
 */
export const PORTAL_PATH = "/portal";
const PORTAL_FRAME_ANCESTORS = "https:";
const PORTAL_HEADERS = [
  // Next cannot drop a header another rule sets, so the site-wide DENY is replaced by a value no browser enforces.
  { key: "X-Frame-Options", value: "ALLOWALL" },
  { key: "Content-Security-Policy", value: `frame-ancestors ${PORTAL_FRAME_ANCESTORS}` },
  { key: "Content-Security-Policy-Report-Only", value: reportOnlyPolicy(PORTAL_FRAME_ANCESTORS) },
];

/** Piece and sound file names are not hashed, so a day is fresh and a week may be served stale while it revalidates. */
const UNHASHED_ASSET_CACHE_CONTROL = "public, max-age=86400, stale-while-revalidate=604800";

const SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "Content-Security-Policy-Report-Only", value: REPORT_ONLY_POLICY },
  { key: "Reporting-Endpoints", value: `${CSP_REPORT_GROUP}="${CSP_REPORT_PATH}"` },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  // The commit this build came from, so the post-deploy health check knows when the new build is live.
  env: {
    BUILD_COMMIT_SHA: process.env.WORKERS_CI_COMMIT_SHA ?? process.env.GITHUB_SHA ?? "",
  },
  reactStrictMode: true,
  /**
   * The middleware strips a trailing slash in the same 308 as its locale and
   * retired-guide redirects, so a URL reaches its canonical form in one hop.
   * Paths it skips lose the slash here, and a slashed `_next` asset path is
   * sent to the not-found page rather than served twice.
   */
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      { source: "/:path*", headers: SECURITY_HEADERS },
      { source: PORTAL_PATH, headers: PORTAL_HEADERS },
      { source: "/pieces/:path*", headers: [{ key: "Cache-Control", value: UNHASHED_ASSET_CACHE_CONTROL }] },
      { source: "/sounds/:path*", headers: [{ key: "Cache-Control", value: UNHASHED_ASSET_CACHE_CONTROL }] },
    ];
  },
  async redirects() {
    return [
      // Vercel serves the production alias without the noindex header it adds to preview hosts.
      {
        source: "/:path*",
        has: [{ type: "host", value: "memory-chess.vercel.app" }],
        destination: "https://thememorychess.com/:path*",
        permanent: true,
      },
      { source: `/:path(${SKIPPED_BY_MIDDLEWARE})/`, destination: "/:path", permanent: true },
      // The first launch's share image, still linked from cards cached elsewhere.
      { source: "/social-preview.png", destination: "/social/v2/memory-chess-1200x630.jpg", permanent: true },
    ];
  },
  async rewrites() {
    return { beforeFiles: [{ source: "/_next/:path+/", destination: "/_not-found" }], afterFiles: [], fallback: [] };
  },
  /** The share preview reads its fonts from disk at request time, which tracing cannot see on its own. */
  outputFileTracingIncludes: { "/api/share/**": ["./src/lib/share/fonts/*.ttf", "./src/lib/share/pieces/*.svg"] },
};

export default withNextIntl(nextConfig);
