import type { AbstractIntlMessages } from "next-intl";
import { within } from "@testing-library/react";
import { act, renderWithIntl, screen } from "@/test-utils/intl";
import { Dashboard } from "@/components/dashboard/Dashboard";
import type { LabData } from "@/hooks/useLabData";
import { DAILY_OPENED_KEY } from "@/lib/lab/daily";
import { persona } from "@/test-utils/labPersona";
import type { PersonaName } from "@/lib/lab/personas";
import { splitClientMessages } from "@/lib/articles/messageScope";
import enMessages from "../../../../messages/en.json";
import koMessages from "../../../../messages/ko.json";

jest.mock("@/lib/analytics/events", () => ({ ...jest.requireActual("@/lib/analytics/events"), trackEvent: jest.fn() }));

let labData: LabData;
jest.mock("@/hooks/useLabData", () => ({ ...jest.requireActual("@/hooks/useLabData"), useLabData: () => labData }));

const show = (name: PersonaName) => {
  labData = persona(name);
  return renderWithIntl(<Dashboard />);
};
const card = () => screen.queryByRole("region", { name: "Today's daily board is ready" });
const dailyTile = () => document.querySelector('[data-tile="daily"]')?.textContent;

beforeEach(() => {
  window.localStorage.clear();
  jest.useFakeTimers({ now: Date.parse("2026-10-08T15:00:00Z") });
});
afterEach(() => jest.useRealTimers());

describe("the dashboard's daily board card", () => {
  it("is the first thing under the page title while today's board is unplayed, with the day's setting and a Play link", () => {
    show("dailyOpen");

    const title = screen.getByRole("heading", { level: 1, name: "Dashboard" });
    expect(title.nextElementSibling?.firstElementChild).toBe(card());
    expect(card()?.querySelector(".lab-dash-daily-setting")).toHaveTextContent("7 pieces and 9 seconds to study.");
    expect([...card()!.querySelectorAll(".lab-dash-daily-fig")].map((figure) => figure.textContent)).toEqual(["7 pieces", "9 s"]);
    expect(within(card()!).getByText("One try")).toBeVisible();
    expect(screen.getByRole("link", { name: "Play today's board" })).toHaveAttribute("href", "/daily");
  });

  const topRow = () => [...(screen.getByRole("heading", { level: 1, name: "Dashboard" }).nextElementSibling?.children ?? [])].filter((child) => child.tagName !== "SCRIPT");
  const proCard = () => screen.queryByRole("complementary", { name: "Memory Chess Pro" });

  it("stands alone in the top row for a player under 10 rounds", () => {
    show("twoRounds");

    expect(proCard()).toBeNull();
    expect(topRow()).toEqual([card()]);
  });

  it("shares the top row with the Pro card once the player has 10 rounds, the daily card first", () => {
    show("plateau");

    expect(topRow()).toEqual([card(), proCard()]);
  });

  it("leaves the Pro card alone in the top row once today's board is opened", () => {
    window.localStorage.setItem(DAILY_OPENED_KEY, "2026-10-08");
    show("plateau");

    expect(topRow()).toEqual([proCard()]);
  });

  it("finds every word of the top row in the messages the dashboard layout sends to the browser", () => {
    const { shared, dashboard } = splitClientMessages(enMessages as unknown as AbstractIntlMessages);
    labData = persona("plateau");
    renderWithIntl(<Dashboard />, { messages: { ...shared, ...dashboard } });

    expect(within(card()!).getByText("One try")).toBeVisible();
    expect(within(proCard()!).getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Deeper stats", "Sync across devices", "Ad-free"]);
  });

  it("is gone once today's board was opened and left unfinished", () => {
    window.localStorage.setItem(DAILY_OPENED_KEY, "2026-10-08");
    show("dailyOpen");

    expect(card()).toBeNull();
  });

  it("is gone once today's board was played, as the daily tile also says", () => {
    window.localStorage.setItem(DAILY_OPENED_KEY, "2026-10-08");
    show("dailyPlayed");

    expect(card()).toBeNull();
    expect(dailyTile()).toMatch(/played/i);
  });

  it("is gone when today's board was played on another device and restored from a backup, as the daily tile also says", () => {
    show("dailyPlayed");

    expect(card()).toBeNull();
    expect(dailyTile()).toMatch(/played/i);
  });

  it("comes back at UTC midnight for the next board without a reload", () => {
    window.localStorage.setItem(DAILY_OPENED_KEY, "2026-10-08");
    jest.setSystemTime(Date.parse("2026-10-08T23:59:30Z"));
    show("dailyOpen");
    expect(card()).toBeNull();

    act(() => jest.advanceTimersByTime(30_000));
    expect(card()).not.toBeNull();
  });

  it("speaks Korean on /ko/dashboard", () => {
    labData = persona("dailyOpen");
    renderWithIntl(<Dashboard />, { locale: "ko", messages: koMessages });

    expect(screen.getByRole("region", { name: "오늘의 데일리 보드가 준비됐어요" })).toHaveTextContent("기물 7개, 암기 시간 9초.");
  });
});
