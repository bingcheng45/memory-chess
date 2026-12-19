import { fireEvent } from "@testing-library/react";
import { render, screen } from "@/test-utils/intl";
import { SupportAsk } from "@/components/community/SupportLink";
import { supportAskRecord } from "@/components/community/supportAskStore";
import { SUPPORT, SUPPORT_ASK_KEY, SUPPORT_MIN_ROUNDS, asksOn, localDay, parseSupportAskRecord } from "@/lib/support";
import { trackEvent } from "@/lib/analytics/events";

jest.mock("@/lib/articles/translatedLocales");
jest.mock("@/i18n/navigation", () => ({ ...jest.requireActual("@/i18n/navigation"), usePathname: () => "/game" }));
jest.mock("@/lib/analytics/events", () => ({ ...jest.requireActual("@/lib/analytics/events"), trackEvent: jest.fn() }));

const DAY_ONE = new Date(2026, 11, 18, 9, 30);
const DAY_TWO = new Date(2026, 11, 19, 9, 30);
const stored = () => JSON.parse(window.localStorage.getItem(SUPPORT_ASK_KEY) ?? "null");
const ask = () => screen.queryByRole("link", { name: "Support the game" });
const hide = () => screen.getByRole("button", { name: "Hide this" });
const supported = () => screen.getByRole("button", { name: "I already did" });
const result = <SupportAsk placement="result" rounds={SUPPORT_MIN_ROUNDS} />;

beforeEach(() => {
  jest.useFakeTimers({ now: DAY_ONE });
  window.localStorage.clear();
  supportAskRecord.reset();
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  jest.clearAllMocks();
});

describe("the ask", () => {
  it("shows the sentence, the link and both controls, and marks the day", () => {
    render(result);

    expect(screen.getByText(/Free to play, built by one person\./)).toBeInTheDocument();
    expect(ask()).toHaveAttribute("href", SUPPORT.url);
    expect(hide()).toBeInTheDocument();
    expect(supported()).toBeInTheDocument();
    expect(stored()).toEqual({ shownDay: "2026-12-18" });
  });

  it("stays on screen through a re-render on the day it first showed", () => {
    const { rerender } = render(result);
    rerender(<SupportAsk placement="result" rounds={SUPPORT_MIN_ROUNDS + 1} />);
    expect(ask()).toBeInTheDocument();
  });

  it("draws nothing for a player under the round threshold and leaves the day unmarked", () => {
    const { container } = render(<SupportAsk placement="result" rounds={SUPPORT_MIN_ROUNDS - 1} />);
    expect(container).toBeEmptyDOMElement();
    expect(window.localStorage.getItem(SUPPORT_ASK_KEY)).toBeNull();
  });
});

describe("Hide this", () => {
  it("hides the ask, reports it once, and stays hidden on a later visit", () => {
    const { unmount } = render(result);
    fireEvent.click(hide());

    expect(ask()).toBeNull();
    expect(jest.mocked(trackEvent).mock.calls).toEqual([[{ name: "support_dismiss", params: { reason: "hide", placement: "result" } }]]);
    expect(stored()).toEqual({ shownDay: "2026-12-18", dismissed: "hide" });

    unmount();
    jest.setSystemTime(DAY_TWO);
    const { container } = render(result);
    expect(container).toBeEmptyDOMElement();
  });
});

describe("I already did", () => {
  it("shows the thank-you once, reports it once, and never asks again", () => {
    const { container, unmount } = render(<SupportAsk placement="dashboard" rounds={40} />);
    fireEvent.click(supported());

    expect(container).toHaveTextContent("Thank you. You will not see this again.");
    expect(ask()).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
    expect(jest.mocked(trackEvent).mock.calls).toEqual([[{ name: "support_dismiss", params: { reason: "supported", placement: "dashboard" } }]]);
    expect(stored()).toEqual({ shownDay: "2026-12-18", dismissed: "supported" });

    unmount();
    jest.setSystemTime(DAY_TWO);
    const later = render(<SupportAsk placement="dashboard" rounds={40} />);
    expect(later.container).toBeEmptyDOMElement();
  });
});

describe("the once-a-day cap", () => {
  it("shows on a first visit, stays away for the rest of that day, and comes back the next", () => {
    const first = render(result);
    expect(ask()).toBeInTheDocument();
    first.unmount();

    const sameDay = render(<SupportAsk placement="dashboard" rounds={30} />);
    expect(sameDay.container).toBeEmptyDOMElement();
    sameDay.unmount();

    jest.setSystemTime(DAY_TWO);
    render(result);
    expect(ask()).toBeInTheDocument();
    expect(stored()).toEqual({ shownDay: "2026-12-19" });
  });

  it("counts the player's local midnight, not UTC", () => {
    expect(localDay(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    expect(localDay(new Date(2026, 0, 6, 0, 0))).toBe("2026-01-06");
  });
});

describe("a store that cannot be used", () => {
  it("shows the ask as before when reads and writes both throw, and Hide still works for the session", () => {
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });

    render(result);
    expect(ask()).toBeInTheDocument();
    fireEvent.click(hide());
    expect(ask()).toBeNull();
    expect(trackEvent).toHaveBeenCalledTimes(1);
  });

  it("reads a damaged value as no record", () => {
    window.localStorage.setItem(SUPPORT_ASK_KEY, "{not json");
    render(result);
    expect(ask()).toBeInTheDocument();
  });
});

describe("the stored record", () => {
  it.each([
    ["null", null],
    ["not json", "{"],
    ["a bare string", '"hide"'],
    ["an unknown reason", '{"dismissed":"later"}'],
    ["a day that is not a day", '{"shownDay":"yesterday"}'],
  ])("reads %s as no record", (_name, text) => {
    expect(parseSupportAskRecord(text)).toBeNull();
  });

  it("keeps only the two fields it knows", () => {
    expect(parseSupportAskRecord('{"dismissed":"supported","shownDay":"2026-12-18","extra":1}')).toEqual({ dismissed: "supported", shownDay: "2026-12-18" });
  });

  it("asks only when nothing was dismissed and today is not already marked", () => {
    expect(asksOn(null, "2026-12-18")).toBe(true);
    expect(asksOn({ shownDay: "2026-12-17" }, "2026-12-18")).toBe(true);
    expect(asksOn({ shownDay: "2026-12-18" }, "2026-12-18")).toBe(false);
    expect(asksOn({ dismissed: "hide", shownDay: "2026-12-01" }, "2026-12-18")).toBe(false);
  });
});
