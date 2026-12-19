import { render } from "@testing-library/react";
import ThemeAnalytics from "@/components/common/ThemeAnalytics";
import { THEME_STORAGE_KEY, chooseTheme } from "@/lib/theme";

let gtag: jest.Mock;

beforeEach(() => {
  gtag = jest.fn();
  window.gtag = gtag;
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: query === "(prefers-color-scheme: dark)",
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
});

afterEach(() => {
  // @ts-expect-error gtag is optional at runtime, as it is on non-production builds
  delete window.gtag;
});

it("tags later events with the theme and reports it once with the system preference", () => {
  render(<ThemeAnalytics />);

  expect(gtag).toHaveBeenCalledWith("set", "user_properties", { theme: "dark", theme_source: "system" });
  expect(gtag).toHaveBeenCalledWith("event", "theme_view", {
    theme: "dark",
    theme_source: "system",
    system_theme: "dark",
  });
});

it("reports a chosen theme as manual", () => {
  window.localStorage.setItem(THEME_STORAGE_KEY, "light");
  render(<ThemeAnalytics />);

  expect(gtag).toHaveBeenCalledWith("event", "theme_view", {
    theme: "light",
    theme_source: "manual",
    system_theme: "dark",
  });
});

it("sends theme_view once per session", () => {
  const first = render(<ThemeAnalytics />);
  first.unmount();
  render(<ThemeAnalytics />);

  const views = gtag.mock.calls.filter(([, name]) => name === "theme_view");
  expect(views).toHaveLength(1);
});

it("retags later events when the theme changes", () => {
  render(<ThemeAnalytics />);
  gtag.mockClear();

  chooseTheme("light");

  expect(gtag).toHaveBeenCalledWith("set", "user_properties", { theme: "light", theme_source: "manual" });
  expect(gtag).not.toHaveBeenCalledWith("event", "theme_change", expect.anything());
});
