import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { ThemeToggle } from "@/components/lab-paper/ThemeToggle";
import { THEME_STORAGE_KEY } from "@/lib/theme";

const messages = { common: { nav: { darkMode: "Dark mode" } } };

let gtag: jest.Mock;

function mockSystem(dark: boolean) {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: dark && query === "(prefers-color-scheme: dark)",
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
}

function renderToggle() {
  return render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <ThemeToggle />
    </NextIntlClientProvider>,
  );
}

beforeEach(() => {
  gtag = jest.fn();
  window.gtag = gtag;
  window.localStorage.clear();
  delete document.documentElement.dataset.theme;
  mockSystem(false);
});

afterEach(() => {
  // @ts-expect-error gtag is optional at runtime, as it is on non-production builds
  delete window.gtag;
});

it("shows a light system as not pressed and switches to dark on click", () => {
  renderToggle();
  const button = screen.getByRole("button", { name: "Dark mode" });
  expect(button).toHaveAttribute("aria-pressed", "false");

  fireEvent.click(button);

  expect(button).toHaveAttribute("aria-pressed", "true");
  expect(document.documentElement.dataset.theme).toBe("dark");
  expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
});

it("reports the switch as a manual change", () => {
  renderToggle();
  fireEvent.click(screen.getByRole("button", { name: "Dark mode" }));

  expect(gtag).toHaveBeenCalledWith("event", "theme_change", { from: "light", to: "dark", theme_source: "manual" });
});

it("switches a dark system to light", () => {
  mockSystem(true);
  renderToggle();
  const button = screen.getByRole("button", { name: "Dark mode" });
  expect(button).toHaveAttribute("aria-pressed", "true");

  fireEvent.click(button);

  expect(document.documentElement.dataset.theme).toBe("light");
  expect(gtag).toHaveBeenCalledWith("event", "theme_change", { from: "dark", to: "light", theme_source: "manual" });
});

it("keeps every toggle on the page in step with a choice made on one of them", () => {
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <ThemeToggle />
      <ThemeToggle />
    </NextIntlClientProvider>,
  );
  const [first, second] = screen.getAllByRole("button", { name: "Dark mode" });

  fireEvent.click(first);

  expect(second).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(second);
  expect(first).toHaveAttribute("aria-pressed", "false");
});
