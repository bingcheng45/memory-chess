import { act, fireEvent } from "@testing-library/react";
import { renderWithIntl, screen } from "@/test-utils/intl";
import { DashboardProInterest } from "@/components/dashboard/DashboardProInterest";
import { proInterestNoted } from "@/components/dashboard/proInterestStore";
import { trackEvent } from "@/lib/analytics/events";

jest.mock("@/lib/analytics/events", () => ({ ...jest.requireActual("@/lib/analytics/events"), trackEvent: jest.fn() }));

const trackMock = jest.mocked(trackEvent);
let seeIt: () => void = () => {};

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  proInterestNoted.reset();
  trackMock.mockClear();
  window.IntersectionObserver = class {
    constructor(callback: IntersectionObserverCallback) {
      seeIt = () => callback([{ isIntersecting: true, intersectionRatio: 1 } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
    }
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver;
});

const row = () => document.querySelector('[data-note="pro"]');

describe("the Pro interest row", () => {
  it("is not drawn for a player under 10 rounds", () => {
    renderWithIntl(<DashboardProInterest rounds={9} />);
    expect(row()).toBeNull();
  });

  it("is not drawn when the switch is off, however many rounds", () => {
    renderWithIntl(<DashboardProInterest rounds={200} enabled={false} />);
    expect(row()).toBeNull();
  });

  it("says plainly that Pro is not built, with one button", () => {
    renderWithIntl(<DashboardProInterest rounds={10} />);
    expect(row()?.textContent).toBe("Memory Chess ProDeeper stats, sync across devices, ad-free. Not built yet. Tell us you would want it.I'd want this");
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(row()?.querySelector("input, a")).toBeNull();
  });

  it("reports one view with the rounds group when seen, and no second view in the same session", () => {
    const first = renderWithIntl(<DashboardProInterest rounds={30} />);
    act(() => seeIt());
    expect(trackMock).toHaveBeenCalledWith({ name: "pro_interest_view", params: { rounds_played: "25-99" } });
    first.unmount();

    renderWithIntl(<DashboardProInterest rounds={30} />);
    act(() => seeIt());
    expect(trackMock.mock.calls.filter(([event]) => event.name === "pro_interest_view")).toHaveLength(1);
  });

  it("counts a click, says it is not built, and turns the button into a disabled Noted", () => {
    renderWithIntl(<DashboardProInterest rounds={120} />);
    fireEvent.click(screen.getByRole("button", { name: "I'd want this" }));

    expect(trackMock).toHaveBeenCalledWith({ name: "pro_interest_click", params: { rounds_played: "100+", surface: "dashboard" } });
    expect(screen.getByRole("status").textContent).toBe("Thanks. This isn't built yet. We count these clicks to decide whether to build it.");
    expect(screen.getByRole("button", { name: "Noted" })).toBeDisabled();
    expect(window.localStorage.getItem("memory-chess-pro-interest")).toBe("true");
  });

  it("counts a click once even when pressed again", () => {
    renderWithIntl(<DashboardProInterest rounds={12} />);
    fireEvent.click(screen.getByRole("button", { name: "I'd want this" }));
    fireEvent.click(screen.getByRole("button", { name: "Noted" }));
    expect(trackMock.mock.calls.filter(([event]) => event.name === "pro_interest_click")).toHaveLength(1);
  });

  it("shows Noted from the start on a device that already clicked", () => {
    window.localStorage.setItem("memory-chess-pro-interest", "true");
    renderWithIntl(<DashboardProInterest rounds={12} />);
    expect(screen.getByRole("button", { name: "Noted" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "I'd want this" })).toBeNull();
  });

  it("still counts the click and shows Noted when storage refuses the write", () => {
    const set = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    renderWithIntl(<DashboardProInterest rounds={12} />);
    fireEvent.click(screen.getByRole("button", { name: "I'd want this" }));
    expect(trackMock).toHaveBeenCalledWith({ name: "pro_interest_click", params: { rounds_played: "10-24", surface: "dashboard" } });
    expect(screen.getByRole("button", { name: "Noted" })).toBeDisabled();
    set.mockRestore();
  });
});
