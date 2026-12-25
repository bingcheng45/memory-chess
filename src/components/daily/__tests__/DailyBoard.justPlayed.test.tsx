import { act, render, screen } from "@/test-utils/intl";
import { DailyBoard } from "@/components/daily/DailyBoard";
import type { DailyRound } from "@/lib/lab/daily";
import type { CountryCode } from "@/lib/leaderboard/countries";
import { useSettingsStore } from "@/stores/settingsStore";

const TODAYS_ROUND = {
  v: 2,
  kind: "daily",
  dailyDay: "2026-10-14",
  endedAt: Date.parse("2026-10-14T12:01:00Z"),
  correct: 5,
  wrong: 1,
  extra: 0,
  solveMs: 9_100,
  memorizeMs: 10_000,
  config: { pieceCount: 7, memorizeSeconds: 10, difficulty: "medium" },
  squares: "ccccc" + "w" + ".".repeat(58),
} as unknown as DailyRound;

const FAILED_SERVER_READ = { today: "2026-10-14", board: null, readAt: 0 };

let mockRecords: readonly DailyRound[] = [];
jest.mock("@/hooks/useLabData", () => ({
  useLabData: () => ({ storage: "available", records: mockRecords }),
}));

const PROMPT = "5 of 7 right Put your score on today's board.";
const COME_BACK = "Come back tomorrow for the next one.";
const prompt = () => document.querySelector(".daily-prompt")?.textContent ?? null;

beforeEach(() => {
  jest.useFakeTimers({ now: Date.parse("2026-10-14T12:02:00Z"), doNotFake: ["queueMicrotask", "nextTick"] });
  window.localStorage.clear();
  useSettingsStore.setState({ countryCode: "SG" as CountryCode });
  mockRecords = [TODAYS_ROUND];
  global.fetch = jest.fn(async () => ({ ok: true, json: async () => ({ data: [] }) })) as unknown as typeof fetch;
});

afterEach(() => {
  jest.useRealTimers();
  // @ts-expect-error gtag is optional at runtime
  delete window.gtag;
  window.history.pushState({}, "", "/");
});

describe("today's board straight after the round", () => {
  it("leads with the score and a call to join, puts the cursor in the name field and takes the marker off the address", async () => {
    window.history.pushState({}, "", "/daily?played=1");

    render(<DailyBoard rendered={FAILED_SERVER_READ} />);
    await act(async () => {});

    expect(prompt()).toBe(PROMPT);
    expect(document.activeElement).toBe(screen.getByLabelText("Name"));
    expect(document.querySelector("[data-just-played]")).not.toBeNull();
    expect(window.location.pathname + window.location.search).toBe("/daily");
  });

  it("shows the result without the prompt on an ordinary visit", async () => {
    window.history.pushState({}, "", "/daily");

    render(<DailyBoard rendered={FAILED_SERVER_READ} />);
    await act(async () => {});

    expect([prompt(), screen.getByText("5 of 7 right").tagName]).toEqual([null, "STRONG"]);
    expect(document.activeElement).toBe(document.body);
  });

  it("asks the player to come back tomorrow, once, and counts it", async () => {
    window.gtag = jest.fn();
    window.history.pushState({}, "", "/daily?played=1");

    render(<DailyBoard rendered={FAILED_SERVER_READ} />);
    await act(async () => {});

    expect(screen.getAllByText(COME_BACK)).toHaveLength(1);
    expect(jest.mocked(window.gtag).mock.calls.filter(([, name]) => name === "daily_come_back_shown")).toEqual([["event", "daily_come_back_shown", {}]]);
  });

  it("does not ask on an ordinary visit to a played board", async () => {
    window.gtag = jest.fn();
    window.history.pushState({}, "", "/daily");

    render(<DailyBoard rendered={FAILED_SERVER_READ} />);
    await act(async () => {});

    expect(screen.queryByText(COME_BACK)).not.toBeInTheDocument();
    expect(window.gtag).not.toHaveBeenCalledWith("event", "daily_come_back_shown", {});
  });
});

describe("a visit from a shared daily result", () => {
  const opens = () => jest.mocked(window.gtag!).mock.calls.filter(([, name]) => name === "share_link_open");

  it("is counted once, naming only the kind of board, after the marker has left the address", async () => {
    let addressWhenCounted = "";
    window.gtag = jest.fn((...[, name]: unknown[]) => {
      if (name === "share_link_open") addressWhenCounted = window.location.search;
    });
    window.history.pushState({}, "", "/daily?shared=2026-10-14&x=1");

    render(<DailyBoard rendered={FAILED_SERVER_READ} />);
    await act(async () => {});

    expect(opens()).toEqual([["event", "share_link_open", { board_type: "daily" }]]);
    expect(addressWhenCounted).toBe("?x=1");
    expect(window.location.pathname + window.location.search).toBe("/daily?x=1");
  });

  it("is not counted on an ordinary visit or a made-up date", async () => {
    window.gtag = jest.fn();
    for (const address of ["/daily", "/daily?shared=yes"]) {
      window.history.pushState({}, "", address);
      const { unmount } = render(<DailyBoard rendered={FAILED_SERVER_READ} />);
      await act(async () => {});
      unmount();
    }

    expect(opens()).toEqual([]);
  });
});
