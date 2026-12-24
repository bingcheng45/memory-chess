"use client";

import { useLocale, useTranslations } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";
import EnglishOnlyLink from "@/components/ui/EnglishOnlyLink";
import { useDailyState } from "@/hooks/useDailyState";
import { englishOnlyLinkSuffix, isServedAtBareEnglishUrl } from "@/lib/seo/englishOnly";

const NAV_LINKS = [
  { href: "/game", labelKey: "nav.play" },
  { href: "/learn", labelKey: "nav.learn" },
  { href: "/articles", labelKey: "nav.articles" },
  { href: "/leaderboard", labelKey: "nav.leaderboard" },
  { href: "/dashboard", labelKey: "nav.dashboard" },
  // The footer links these two, so phones drop them to keep the row on one line.
  { href: "/about", labelKey: "nav.about", itemClass: "hidden sm:list-item" },
  { href: "/changelog", labelKey: "nav.changelog", itemClass: "hidden sm:list-item" },
] as const;

const prefetchOf = (href: string) => (href === "/game" ? undefined : false);

const LINK_CLASS =
  "relative inline-flex min-h-11 items-center gap-1.5 rounded-full px-1 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peach-300 sm:px-3.5";
const IDLE_CLASS = "text-text-muted hover:bg-white/5 hover:text-peach-300";
const CURRENT_CLASS = "bg-peach-500/10 text-peach-300";
const EN_MARKER_CLASS =
  "rounded border border-white/15 px-1 font-mono text-xs leading-4 text-text-muted";

export default function SiteNav() {
  const t = useTranslations("common");
  const entry = useTranslations("dailyEntry");
  const dailyReady = useDailyState()?.status === "ready";
  const pathname = usePathname();
  const locale = useLocale();
  const englishSuffix = englishOnlyLinkSuffix(locale);

  return (
    <nav aria-label="Main" className="mt-3 w-full">
      <ul className="flex flex-wrap items-center justify-center gap-y-1 sm:gap-x-2">
        {NAV_LINKS.map((link) => {
          const { href, labelKey } = link;
          const isCurrent = pathname === href;
          const linkProps = {
            className: `${LINK_CLASS} ${isCurrent ? CURRENT_CLASS : IDLE_CLASS}`,
            "aria-current": isCurrent ? ("page" as const) : undefined,
          };
          const label = t(labelKey);
          const marked = dailyReady && href === "/dashboard";

          return (
            <li key={href} className={"itemClass" in link ? link.itemClass : undefined}>
              {isServedAtBareEnglishUrl(href, locale) ? (
                // The footer's " (English)" suffix is too wide for this row at
                // 320px, so the row shows a compact marker and the accessible
                // name keeps the full suffix.
                <EnglishOnlyLink
                  href={href}
                  prefetch={prefetchOf(href)}
                  {...linkProps}
                  aria-label={englishSuffix ? `${label}${englishSuffix}` : undefined}
                >
                  {(suffix) => (
                    <>
                      {label}
                      {suffix && (
                        <span aria-hidden="true" className={EN_MARKER_CLASS}>
                          EN
                        </span>
                      )}
                    </>
                  )}
                </EnglishOnlyLink>
              ) : (
                <Link
                  href={href}
                  prefetch={prefetchOf(href)}
                  {...linkProps}
                  aria-label={marked ? entry("navReady", { label }) : undefined}
                >
                  {label}
                  {marked && (
                    <span aria-hidden="true" className="absolute right-0 top-2 h-1.5 w-1.5 rounded-full bg-peach-500" />
                  )}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
