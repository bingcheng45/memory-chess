import { act, fireEvent, waitFor } from "@testing-library/react";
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
  global.fetch = jest.fn();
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

  it("says plainly that Pro is not built, with one button and no field until pressed", () => {
    renderWithIntl(<DashboardProInterest rounds={10} />);
    expect(screen.getByRole("heading", { level: 2, name: "Memory Chess Pro" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["Deeper stats", "Sync across devices", "Ad-free"]);
    expect(screen.getByText("Not built yet. Want one email when it opens?")).toBeInTheDocument();
    expect(row()?.textContent).not.toMatch(/\$|€|price|per month/i);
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

  it("opens a one-field form with its promise, focused, and counts the click and the open", () => {
    renderWithIntl(<DashboardProInterest rounds={120} />);
    fireEvent.click(screen.getByRole("button", { name: "Email me when it opens" }));

    expect(trackMock.mock.calls.map(([event]) => event)).toEqual([
      { name: "pro_interest_click", params: { rounds_played: "100+", surface: "dashboard" } },
      { name: "pro_signup_open", params: { rounds_played: "100+" } },
    ]);
    const field = screen.getByRole("textbox", { name: "Your email" });
    expect(document.activeElement).toBe(field);
    expect(screen.getAllByRole("textbox")).toHaveLength(1);
    expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Notify me"]);
    expect(screen.getByText("We will email you once, when Pro opens. Nothing else. Delete on request.")).toBeInTheDocument();
  });

  const open = () => fireEvent.click(screen.getByRole("button", { name: "Email me when it opens" }));
  const type = (text: string) => fireEvent.change(screen.getByRole("textbox", { name: "Your email" }), { target: { value: text } });
  const submit = () => fireEvent.click(screen.getByRole("button", { name: "Notify me" }));
  const answer = (ok: boolean) => jest.mocked(global.fetch).mockResolvedValue({ ok } as Response);
  const submits = () => trackMock.mock.calls.filter(([event]) => event.name === "pro_signup_submit").map(([event]) => event.params);

  it("refuses an address that is not one without sending it", () => {
    renderWithIntl(<DashboardProInterest rounds={12} />);
    open();
    type("not-an-address");
    submit();

    expect(screen.getByRole("alert").textContent).toBe("Enter an email address, like name@example.com.");
    expect(screen.getByRole("textbox", { name: "Your email" })).toHaveAttribute("aria-invalid", "true");
    expect(global.fetch).not.toHaveBeenCalled();
    expect(submits()).toEqual([]);
  });

  it("sends the address alone, thanks the player, and keeps Noted on this device", async () => {
    answer(true);
    renderWithIntl(<DashboardProInterest rounds={12} />);
    open();
    type(" player@example.com ");
    submit();

    expect(await screen.findByRole("button", { name: "Noted" })).toBeDisabled();
    expect(global.fetch).toHaveBeenCalledWith("/api/pro-waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "player@example.com", website: "" }),
    });
    expect(screen.getByRole("status").textContent).toBe("Thanks. You are on the list. We will email you once, when Pro opens.");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(submits()).toEqual([{ ok: true }]);
    expect(JSON.stringify(trackMock.mock.calls)).not.toContain("player@example.com");
    expect(window.localStorage.getItem("memory-chess-pro-waitlist")).toBe("true");
  });

  it("keeps the form and the address when the server does not save it, and says so", async () => {
    answer(false);
    renderWithIntl(<DashboardProInterest rounds={12} />);
    open();
    type("player@example.com");
    submit();

    expect(await screen.findByText("It was not saved. Please try again in a few minutes.")).toHaveAttribute("role", "alert");
    expect(screen.getByRole("textbox", { name: "Your email" })).toHaveValue("player@example.com");
    expect(screen.getByRole("button", { name: "Notify me" })).toBeEnabled();
    expect(submits()).toEqual([{ ok: false }]);
    expect(window.localStorage.getItem("memory-chess-pro-waitlist")).toBeNull();
  });

  it("reports a failed submit when the network is down", async () => {
    jest.mocked(global.fetch).mockRejectedValue(new TypeError("offline"));
    renderWithIntl(<DashboardProInterest rounds={12} />);
    open();
    type("player@example.com");
    submit();

    await waitFor(() => expect(submits()).toEqual([{ ok: false }]));
    expect(screen.getByRole("alert").textContent).toBe("It was not saved. Please try again in a few minutes.");
  });

  it("shows Noted from the start on a device that already signed up", () => {
    window.localStorage.setItem("memory-chess-pro-waitlist", "true");
    renderWithIntl(<DashboardProInterest rounds={12} />);
    expect(screen.getByRole("button", { name: "Noted" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Email me when it opens" })).toBeNull();
  });

  it("offers the signup again to a device that only pressed the old I'd want this button", () => {
    window.localStorage.setItem("memory-chess-pro-interest", "true");
    renderWithIntl(<DashboardProInterest rounds={12} />);
    expect(screen.getByRole("button", { name: "Email me when it opens" })).toBeEnabled();
  });
});
