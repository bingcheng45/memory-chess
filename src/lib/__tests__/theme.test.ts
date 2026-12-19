import {
  THEME_COLORS,
  THEME_INIT_SNIPPET,
  THEME_STORAGE_KEY,
  applyTheme,
  chooseTheme,
  readStoredTheme,
  readThemeState,
  subscribeToTheme,
} from "@/lib/theme";

function setSystemDark(dark: boolean) {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: dark && query === "(prefers-color-scheme: dark)",
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  }));
}

beforeEach(() => {
  window.localStorage.clear();
  delete document.documentElement.dataset.theme;
  document.head.innerHTML = "";
  setSystemDark(false);
});

describe("readThemeState", () => {
  it("follows the system setting when the visitor chose nothing", () => {
    setSystemDark(true);
    expect(readThemeState()).toEqual({ theme: "dark", source: "system", system: "dark" });
  });

  it("lets a stored choice win over the system setting", () => {
    setSystemDark(true);
    window.localStorage.setItem(THEME_STORAGE_KEY, "light");
    expect(readThemeState()).toEqual({ theme: "light", source: "manual", system: "dark" });
  });

  it("ignores a stored value that is not a theme", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "sepia");
    expect(readStoredTheme()).toBeNull();
    expect(readThemeState().source).toBe("system");
  });
});

describe("chooseTheme", () => {
  it("stores the choice and puts it on the page", () => {
    chooseTheme("dark");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("still shows the choice when storage refuses it", () => {
    const spy = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => chooseTheme("dark")).not.toThrow();
    expect(document.documentElement.dataset.theme).toBe("dark");
    spy.mockRestore();
  });
});

describe("applyTheme", () => {
  it("sets the browser chrome colour and drops the system-only media condition", () => {
    document.head.innerHTML = '<meta name="theme-color" content="#f5f8f7" media="(prefers-color-scheme: light)">';
    applyTheme("dark");
    const meta = document.querySelector('meta[name="theme-color"]');
    expect(meta?.getAttribute("content")).toBe(THEME_COLORS.dark);
    expect(meta?.hasAttribute("media")).toBe(false);
  });
});

describe("THEME_INIT_SNIPPET", () => {
  it("applies a stored theme before paint and leaves the page alone otherwise", () => {
    new Function(THEME_INIT_SNIPPET)();
    expect(document.documentElement.dataset.theme).toBeUndefined();

    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    new Function(THEME_INIT_SNIPPET)();
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});

describe("when storage refuses the choice", () => {
  it("still reads the theme on the page as a manual choice", () => {
    setSystemDark(false);
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    chooseTheme("dark");
    expect(readThemeState()).toEqual({ theme: "dark", source: "manual", system: "light" });
    jest.restoreAllMocks();
  });
});

describe("subscribeToTheme", () => {
  it("calls back on a choice and stops after unsubscribing", () => {
    const callback = jest.fn();
    const unsubscribe = subscribeToTheme(callback);
    chooseTheme("dark");
    expect(callback).toHaveBeenCalledTimes(1);
    unsubscribe();
    chooseTheme("light");
    expect(callback).toHaveBeenCalledTimes(1);
  });
});
