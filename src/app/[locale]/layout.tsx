import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import "../globals.css";

// Import Vercel packages dynamically to avoid build errors
import dynamic from "next/dynamic";
const Analytics = dynamic(() =>
  import("@vercel/analytics/react").then((mod) => mod.Analytics),
);
const SpeedInsights = dynamic(() =>
  import("@vercel/speed-insights/next").then((mod) => mod.SpeedInsights),
);
import SiteGoogleAnalytics from "@/components/common/SiteGoogleAnalytics";
import SiteDatabuddy from "@/components/common/SiteDatabuddy";
import SoundStopNavigator from "@/components/common/SoundStopNavigator";
import ThemeAnalytics from "@/components/common/ThemeAnalytics";
import { THEME_COLORS, THEME_INIT_SNIPPET } from "@/lib/theme";
import ChangelogBanner from "@/components/ui/ChangelogBanner";
import {
  isChangelogAnnouncementActive,
  LATEST_CHANGELOG_ENTRY,
} from "@/lib/changelog";
import SiteFooter from "@/components/lab-paper/SiteFooter";
import { ADSENSE_CLIENT_ID, ADSENSE_SCRIPT_ENABLED, ADSENSE_SCRIPT_URL } from "@/lib/adsense";
import {
  AHREFS_ANALYTICS_KEY,
  AHREFS_ANALYTICS_SCRIPT_URL,
} from "@/lib/ahrefs";
import { routing, type Locale } from "@/i18n/routing";
import { splitClientMessages } from "@/lib/articles/messageScope";
import { fontRequestScript, getSansFontClass, geistMono } from "@/lib/fonts";
import { buildAlternates, localizedUrl } from "@/lib/seo/alternates";
import { socialMetadata } from "@/lib/seo/brand";

// Define your site URL for canonical and OG URLs
const siteUrl = "https://thememorychess.com";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  // The home route sets no metadata of its own, so its copy comes from the
  // layout defaults. Every other route overrides both in its own generateMetadata.
  const t = await getTranslations({ locale, namespace: "home.meta" });
  const social = socialMetadata({
    title: t("socialTitle"),
    description: t("socialDescription"),
    url: localizedUrl("/", locale),
  });

  return {
    // Basic Metadata
    title: {
      default: t("title"),
      template: "%s | Memory Chess",
    },
    description: t("description"),

    // Canonical + hreflang for the home route; child routes override via route metadata
    alternates: buildAlternates("/", locale),

    // Icons
    icons: {
      icon: "/favicon.ico",
      apple: "/apple-touch-icon.png",
    },

    // Open Graph (Facebook, LinkedIn) metadata
    openGraph: { ...social.openGraph, type: "website", siteName: "Memory Chess" },

    // X caches cards against the *page* URL, not the image URL, so a
    // query-string bump on the artwork does nothing -- share a fresh URL
    // variant (e.g. ?s=x) to force a re-crawl after artwork changes.
    twitter: {
      ...social.twitter,
      title: t("twitterTitle"),
      description: t("twitterDescription"),
      creator: "@TheMemoryChess",
      site: "@TheMemoryChess",
    },

    // Robots - default Next.js sets index, follow
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },

    // Verification for search consoles (add yours when available)
    // AdSense verifies ownership from this tag. The adsbygoogle script in the
    // document head and a correct ads.txt both also count, but the tag is the
    // method Google's own console asks for first and the only one that keeps
    // working if the script is ever blocked or deferred.
    verification: {
      other: {
        "google-adsense-account": ADSENSE_CLIENT_ID,
      },
    },

    // App information for progressive web app
    applicationName: "Memory Chess",
    appleWebApp: {
      title: "Memory Chess",
      statusBarStyle: "default",
      capable: true,
    },

    // Content type
    metadataBase: new URL(siteUrl),
    creator: "Bing Cheng",
    publisher: "Memory Chess",
  };
}

/** The browser chrome takes the Lab Paper page colour (--lp-paper) of the visitor's system theme; the toggle rewrites it for a chosen one. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
  colorScheme: "light dark",
};

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Required for the locale segment to stay statically rendered, which the
  // whole SEO story depends on.
  setRequestLocale(locale);

  // Local and preview builds would otherwise count test runs as real visitors.
  const countsVisitors = process.env.VERCEL_ENV === "production";

  // The articles, home and game layouts add their own groups, so no other page carries them.
  const { shared: messages } = splitClientMessages(await getMessages({ locale }));
  const fontRequest = fontRequestScript(locale as Locale);

  return (
    // data-theme is set by the script below before the first paint, so the server markup never has it.
    <html lang={locale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SNIPPET }} />
        {fontRequest && <script dangerouslySetInnerHTML={{ __html: fontRequest }} />}
        {ADSENSE_SCRIPT_ENABLED && <script async src={ADSENSE_SCRIPT_URL} crossOrigin="anonymous" />}
        {countsVisitors && (
          <script
            async
            src={AHREFS_ANALYTICS_SCRIPT_URL}
            data-key={AHREFS_ANALYTICS_KEY}
          />
        )}
      </head>
      <body
        className={`${getSansFontClass(locale as Locale)} ${geistMono.variable} min-h-screen bg-bg-dark text-text-primary antialiased`}
      >
        <NextIntlClientProvider messages={messages}>
          <ChangelogBanner
            announce={isChangelogAnnouncementActive(LATEST_CHANGELOG_ENTRY)}
            version={LATEST_CHANGELOG_ENTRY.version}
            publishedAt={LATEST_CHANGELOG_ENTRY.publishedAt}
          />
          {children}
          <SiteFooter />
          <Analytics />
          <SpeedInsights />
          {countsVisitors && <SiteGoogleAnalytics />}
          {countsVisitors && <SiteDatabuddy />}
          <SoundStopNavigator />
          <ThemeAnalytics />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
