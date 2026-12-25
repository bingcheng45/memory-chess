import { act, fireEvent, render, screen } from "@/test-utils/intl";
import { DailyCard } from "@/components/daily/DailyCard";
import { trackEvent } from "@/lib/analytics/events";
import type { DailyBoard, DailyRound } from "@/lib/lab/daily";

jest.mock("@/lib/analytics/events", () => ({ ...jest.requireActual("@/lib/analytics/events"), trackEvent: jest.fn() }));

const FIRST_SHARED_DAY = "2027-01-23";
const SQUARES = "x" + "m" + "." + "c" + "w" + "c" + ".".repeat(58);
const RESULT = `Memory Chess daily board ${FIRST_SHARED_DAY}\n🟩🟩🟨🟥🟧 2/4`;
const SHARED = `${RESULT}\nhttps://thememorychess.com/daily?shared=${FIRST_SHARED_DAY}`;

const played = (day: string): DailyBoard => ({
  status: "played",
  day,
  streak: { current: 1, best: 1 } as never,
  round: { v: 2, kind: "daily", dailyDay: day, correct: 2, wrong: 1, extra: 1, solveMs: 12_340, config: { pieceCount: 4, memorizeSeconds: 10, difficulty: null }, squares: SQUARES } as unknown as DailyRound,
});

const show = (day = FIRST_SHARED_DAY) => render(<DailyCard board={played(day)} setting={null} joined={null} standing={null} onJoined={jest.fn()} />);
const press = (name: string) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));
const shares = () => jest.mocked(trackEvent).mock.calls.map(([event]) => event).filter(({ name }) => name === "result_share");
const cells = () => [...document.querySelectorAll<HTMLElement>(".daily-share-cells i")];

let writeText: jest.Mock;
let onScreen: (() => void)[] = [];
let mediaMatches: readonly string[] = [];

beforeEach(() => {
  jest.mocked(trackEvent).mockClear();
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ country: null }) });
  writeText = jest.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
  mediaMatches = [];
  window.matchMedia = jest.fn((query: string) => ({ matches: mediaMatches.includes(query), addEventListener: jest.fn(), removeEventListener: jest.fn() })) as never;
  onScreen = [];
  window.IntersectionObserver = class {
    constructor(callback: IntersectionObserverCallback) {
      onScreen.push(() => callback([{ isIntersecting: true, intersectionRatio: 1 } as IntersectionObserverEntry], this as never));
    }
    observe() {}
    disconnect() {}
  } as never;
});

afterEach(() => {
  Reflect.deleteProperty(navigator, "share");
  Reflect.deleteProperty(Element.prototype, "animate");
});

describe("sharing the daily result", () => {
  it("keeps the plain copy, with no link and no event, before its first board", async () => {
    show("2027-01-22");
    await press("Copy result");

    expect(writeText).toHaveBeenCalledWith(expect.not.stringContaining("https://"));
    expect(shares()).toEqual([]);
    expect(cells()).toEqual([]);
  });

  it("copies the result and the board's link in one press, and counts it", async () => {
    show();
    await press("Copy result");

    expect(writeText).toHaveBeenCalledWith(SHARED);
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
    expect(shares()).toEqual([{ name: "result_share", params: { method: "copy_text", board_type: "daily" } }]);
  });

  it("opens the share sheet on a phone that has one, and counts it", async () => {
    mediaMatches = ["(pointer: coarse)"];
    const share = jest.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "share", { configurable: true, value: share });

    show();
    await press("Share");

    expect(share).toHaveBeenCalledWith({ text: SHARED });
    expect(writeText).not.toHaveBeenCalled();
    expect(shares()).toEqual([{ name: "result_share", params: { method: "native", board_type: "daily" } }]);
  });

  it("counts nothing and copies nothing when the player closes the share sheet", async () => {
    mediaMatches = ["(pointer: coarse)"];
    Object.defineProperty(navigator, "share", { configurable: true, value: jest.fn().mockRejectedValue(new DOMException("closed", "AbortError")) });

    show();
    await press("Share");

    expect([shares(), writeText.mock.calls]).toEqual([[], []]);
  });

  it("copies instead when the share sheet fails", async () => {
    mediaMatches = ["(pointer: coarse)"];
    Object.defineProperty(navigator, "share", { configurable: true, value: jest.fn().mockRejectedValue(new DOMException("refused", "NotAllowedError")) });

    show();
    await press("Share");

    expect(writeText).toHaveBeenCalledWith(SHARED);
    expect(shares()).toEqual([{ name: "result_share", params: { method: "copy_text", board_type: "daily" } }]);
  });

  it("shows the text to copy by hand when the clipboard is refused, and counts nothing", async () => {
    writeText.mockRejectedValue(new Error("refused"));

    show();
    await press("Copy result");

    expect(document.querySelector(".daily-share-text")?.textContent).toBe(SHARED);
    expect(shares()).toEqual([]);
  });
});

describe("the row that is shared", () => {
  it("shows one square per piece, sorted by how it went", () => {
    show();

    expect(cells().map((cell) => cell.dataset.outcome)).toEqual(["c", "c", "w", "m", "x"]);
  });

  it("flies each square from its place on the board once the row is on screen", () => {
    const flown: Element[] = [];
    Element.prototype.animate = function (this: Element) {
      flown.push(this);
      return {} as Animation;
    } as never;

    show();
    expect(flown).toEqual([]);
    act(() => onScreen.forEach((arrive) => arrive()));

    expect(flown).toHaveLength(5);
    expect(flown).toEqual(cells());
  });

  it("stays still for a player who asked for less motion", () => {
    mediaMatches = ["(prefers-reduced-motion: reduce)"];
    const animate = jest.fn();
    Element.prototype.animate = animate as never;

    show();
    act(() => onScreen.forEach((arrive) => arrive()));

    expect(animate).not.toHaveBeenCalled();
  });
});

describe("the card straight after the round", () => {
  it.each([
    [FIRST_SHARED_DAY, "daily-share-lead"],
    ["2027-01-22", "daily-prompt"],
  ])("on %s lands with .%s at the top, so nothing the player needs is above the screen", (day, landing) => {
    const scrolled: Element[] = [];
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolled.push(this);
    };

    render(<DailyCard board={played(day)} setting={null} joined={null} standing={null} onJoined={jest.fn()} justPlayed />);

    expect(scrolled).toHaveLength(1);
    expect(scrolled[0]).toHaveClass(landing);
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  });
});
