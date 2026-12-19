import { fireEvent, render, screen } from "@/test-utils/intl";
import DailyPrompt from "@/components/game/DailyPrompt";
import { DAILY_PROMPT_SHOWN_KEY } from "@/lib/daily/dailyPrompt";
import { DAILY_OPENED_KEY } from "@/lib/lab/daily";
import frMessages from "../../../../messages/fr.json";

const LINE = "Today's daily board is open.";
const LINK = "Play today's board";

function renderAt(iso: string, props: Partial<Parameters<typeof DailyPrompt>[0]> = {}) {
  jest.useFakeTimers({ now: Date.parse(iso) });
  return render(<DailyPrompt roundsPlayed={3} firstRoundDay="2026-12-19" boardType="free" {...props} />);
}

beforeEach(() => {
  window.localStorage.clear();
  window.gtag = jest.fn();
});

afterEach(() => {
  jest.useRealTimers();
  // @ts-expect-error gtag is optional at runtime
  delete window.gtag;
});

describe("DailyPrompt", () => {
  it("offers today's board after round 3 of a first visit, with a link that starts it, and counts the showing once", () => {
    renderAt("2026-12-19T10:00:00");

    expect(screen.getByText(LINE)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: LINK })).toHaveAttribute("href", "/game?pieceCount=12&memorizeTime=4&from=daily");
    expect(window.gtag).toHaveBeenCalledWith("event", "daily_prompt_shown", { trigger: "round3", rounds_played: "2-5" });
    expect(window.gtag).toHaveBeenCalledTimes(1);
    expect(window.localStorage.getItem(DAILY_PROMPT_SHOWN_KEY)).toBe("2026-12-19");
  });

  it("stays hidden after round 2 and sends nothing", () => {
    renderAt("2026-12-19T10:00:00", { roundsPlayed: 2 });

    expect(screen.queryByText(LINE)).not.toBeInTheDocument();
    expect(window.gtag).not.toHaveBeenCalled();
  });

  it("stays hidden on a second result the same day", () => {
    window.localStorage.setItem(DAILY_PROMPT_SHOWN_KEY, "2026-12-21");
    renderAt("2026-12-21T10:00:00", { roundsPlayed: 8 });

    expect(screen.queryByText(LINE)).not.toBeInTheDocument();
  });

  it("stays hidden once today's daily board was opened", () => {
    window.localStorage.setItem(DAILY_OPENED_KEY, "2026-12-21");
    renderAt("2026-12-21T10:00:00", { roundsPlayed: 8 });

    expect(screen.queryByText(LINE)).not.toBeInTheDocument();
  });

  it("shows on a later day after any round and counts a click", () => {
    renderAt("2026-12-21T10:00:00", { roundsPlayed: 8 });

    expect(window.gtag).toHaveBeenCalledWith("event", "daily_prompt_shown", { trigger: "later_day", rounds_played: "6+" });
    // A modified click opens a new tab, which the page leaves to the browser.
    fireEvent.click(screen.getByRole("link", { name: LINK }), { ctrlKey: true });
    expect(window.gtag).toHaveBeenCalledWith("event", "daily_prompt_click", { trigger: "later_day" });
  });

  it("is written in the player's language", () => {
    jest.useFakeTimers({ now: Date.parse("2026-12-19T10:00:00") });
    render(<DailyPrompt roundsPlayed={3} firstRoundDay="2026-12-19" boardType="free" />, { locale: "fr", messages: frMessages });

    expect(screen.getByText("Le plateau du jour est ouvert.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Jouer le plateau du jour" })).toHaveAttribute("href", "/fr/game?pieceCount=12&memorizeTime=4&from=daily");
  });
});
