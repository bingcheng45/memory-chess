/**
 * Light and dark theme. The CSS follows the visitor's system setting on its own; a visitor who picks a theme with the
 * header toggle stores it here, and it then wins over the system setting. `data-theme` on <html> carries the choice
 * and is absent while the visitor has made none.
 */

export type Theme = "light" | "dark";

/** `system` is a theme the browser's own setting picked; `manual` is one the visitor chose with the toggle. */
export type ThemeSource = "system" | "manual";

export const THEME_STORAGE_KEY = "mc-theme";

/** The page colour of each theme (--lp-paper), which the browser chrome takes. */
export const THEME_COLORS: Record<Theme, string> = { light: "#f5f8f7", dark: "#111214" };

const DARK_QUERY = "(prefers-color-scheme: dark)";

function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

export function readStoredTheme(): Theme | null {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function systemTheme(): Theme {
  return typeof window.matchMedia === "function" && window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

export interface ThemeState {
  readonly theme: Theme;
  readonly source: ThemeSource;
  readonly system: Theme;
}

/**
 * The theme on screen now and why. A choice counts when it is stored or, if storage refused it, when it is on <html>:
 * chooseTheme puts it there either way, so the toggle and analytics still agree with the page.
 */
export function readThemeState(): ThemeState {
  const system = systemTheme();
  const chosen = readStoredTheme() ?? appliedTheme();
  return chosen ? { theme: chosen, source: "manual", system } : { theme: system, source: "system", system };
}

function appliedTheme(): Theme | null {
  const applied = document.documentElement.dataset.theme;
  return isTheme(applied) ? applied : null;
}

const THEME_CHANGE_EVENT = "mc-theme-change";

/** Calls back when the theme on screen may have changed: a choice made anywhere on the page, or the system setting moving. Returns the unsubscribe. */
export function subscribeToTheme(callback: () => void): () => void {
  const query = typeof window.matchMedia === "function" ? window.matchMedia(DARK_QUERY) : null;
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  query?.addEventListener("change", callback);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
    query?.removeEventListener("change", callback);
  };
}

/** Puts a theme on <html> and on the browser chrome. */
export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  root.dataset.theme = theme;
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
    meta.removeAttribute("media");
    meta.setAttribute("content", THEME_COLORS[theme]);
  }
}

/** Stores the visitor's choice and shows it. A browser that refuses storage still shows it for this page view. */
export function chooseTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private windows and blocked site data: the choice lasts until the page closes.
  }
  applyTheme(theme);
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

/**
 * Runs in <head> before the first paint, so a visitor who chose a theme never sees the other one flash. With no
 * stored choice it does nothing and the stylesheet's prefers-color-scheme rules decide.
 */
export const THEME_INIT_SNIPPET = `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;}catch(e){}})();`;
