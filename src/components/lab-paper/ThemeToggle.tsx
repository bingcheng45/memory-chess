"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { setThemeUserProperties } from "@/components/common/ThemeAnalytics";
import { trackEvent } from "@/lib/analytics/events";
import { chooseTheme, readThemeState, type Theme } from "@/lib/theme";

const MOON_PATH = "M13.5 9.6A5.8 5.8 0 0 1 6.4 2.5a5.8 5.8 0 1 0 7.1 7.1Z";

interface ThemeToggleProps {
  readonly className?: string;
  /** Shows the name beside the icon, for the menu panel and the footer; the header row has room for the icon only. */
  readonly showLabel?: boolean;
}

/** One toggle in the header row where it fits (header-fit.mjs decides), and one in the menu panel and the footer, which every width reaches. */
export function ThemeToggle({ className, showLabel = false }: ThemeToggleProps) {
  const nav = useTranslations("common.nav");
  // Unknown until the browser reports it, so the server markup and the first client render agree.
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(readThemeState().theme);
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => setTheme(readThemeState().theme);
    query.addEventListener("change", onSystemChange);
    return () => query.removeEventListener("change", onSystemChange);
  }, []);

  const onClick = () => {
    const from = readThemeState().theme;
    const to: Theme = from === "dark" ? "light" : "dark";
    chooseTheme(to);
    setTheme(to);
    setThemeUserProperties();
    trackEvent({ name: "theme_change", params: { from, to, theme_source: "manual" } });
  };

  return (
    <button
      type="button"
      className={`lab-theme-toggle ${showLabel ? "lab-theme-toggle-labelled" : ""} ${className ?? ""}`.replace(/\s+/g, " ").trim()}
      aria-label={nav("darkMode")}
      aria-pressed={theme === null ? undefined : theme === "dark"}
      onClick={onClick}
    >
      {showLabel ? (
        // Beside its name the icon always shows the dark theme; the pressed state, not the icon, says whether it is on.
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d={MOON_PATH} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      ) : (
        <>
          <svg className="lab-theme-moon" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d={MOON_PATH} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          <svg className="lab-theme-sun" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </>
      )}
      {showLabel && <span>{nav("darkMode")}</span>}
    </button>
  );
}
