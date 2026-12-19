"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics/events";
import { readThemeState, subscribeToTheme } from "@/lib/theme";

const SESSION_KEY = "mc-theme-view";

/** Sets the GA4 user properties every later event carries. Only the theme name and where it came from, never anything about the visitor. */
export function setThemeUserProperties(): void {
  const { theme, source } = readThemeState();
  if (typeof window.gtag === "function") window.gtag("set", "user_properties", { theme, theme_source: source });
}

/**
 * Tags the visitor's events with the theme they play in, so light and dark can be compared, and reports it once per
 * session with the system preference beside it: that is the share of visitors who would be in dark by default.
 */
export default function ThemeAnalytics() {
  // Retags later events whenever the theme changes: a manual choice, or the system setting moving for a visitor who chose none.
  useEffect(() => subscribeToTheme(setThemeUserProperties), []);

  useEffect(() => {
    setThemeUserProperties();
    try {
      if (window.sessionStorage.getItem(SESSION_KEY)) return;
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Without session storage the event goes once per page view, which still counts.
    }
    const { theme, source, system } = readThemeState();
    trackEvent({ name: "theme_view", params: { theme, theme_source: source, system_theme: system } });
  }, []);

  return null;
}
