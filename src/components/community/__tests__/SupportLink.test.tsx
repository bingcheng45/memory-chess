import { act, fireEvent } from "@testing-library/react";
import { render, screen } from "@/test-utils/intl";
import { SupportAsk, SupportLink } from "@/components/community/SupportLink";
import Footer from "@/components/ui/Footer";
import { LabPaperFooter } from "@/components/lab-paper/LabPaperFooter";
import { SUPPORT, SUPPORT_MIN_ROUNDS, SUPPORT_PLACEMENTS, isSupportAsk } from "@/lib/support";
import { supportAskRecord } from "@/components/community/supportAskStore";
import { trackEvent } from "@/lib/analytics/events";

jest.mock("@/lib/articles/translatedLocales");
let pathname = "/learn";
jest.mock("@/i18n/navigation", () => ({ ...jest.requireActual("@/i18n/navigation"), usePathname: () => pathname }));
jest.mock("@/lib/analytics/events", () => ({ ...jest.requireActual("@/lib/analytics/events"), trackEvent: jest.fn() }));

const URL = "https://ko-fi.com/example";
const original = SUPPORT.url;
beforeEach(() => {
  window.localStorage.clear();
  supportAskRecord.reset();
});
afterEach(() => {
  SUPPORT.url = original;
  jest.clearAllMocks();
});

describe("with no support page set", () => {
  beforeEach(() => {
    SUPPORT.url = "";
  });

  it("ships pointing at the Ko-fi page", () => {
    expect(original).toBe("https://ko-fi.com/bingcheng45");
  });

  it("draws no link and no ask, even for a long-time player", () => {
    const { container } = render(
      <>
        <SupportLink placement="footer">Support</SupportLink>
        <SupportAsk placement="result" rounds={500} />
      </>,
    );
    expect(container).toBeEmptyDOMElement();
    expect(isSupportAsk(500)).toBe(false);
  });

  it.each([
    ["the site footer", Footer],
    ["the Lab Paper footer", LabPaperFooter],
  ])("leaves %s without a support link", (_name, Component) => {
    render(<Component />);
    expect(screen.queryByRole("link", { name: /Support (the game|us)/ })).toBeNull();
  });
});

describe("with a support page set", () => {
  beforeEach(() => {
    SUPPORT.url = URL;
  });

  it.each(SUPPORT_PLACEMENTS)("opens the page in a new tab with the %s id and reports the click", (placement) => {
    render(<SupportLink placement={placement}>Support</SupportLink>);

    const link = screen.getByRole("link", { name: "Support" });
    expect(link).toHaveAttribute("href", URL);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveAttribute("id", `support-${placement}`);

    fireEvent.click(link);
    expect(trackEvent).toHaveBeenCalledWith({ name: "support_click", params: { placement } });
  });

  it("reports a middle-click once and ignores a right-click", () => {
    render(<SupportLink placement="footer">Support</SupportLink>);
    const link = screen.getByRole("link", { name: "Support" });

    fireEvent(link, new MouseEvent("auxclick", { bubbles: true, button: 2 }));
    expect(trackEvent).not.toHaveBeenCalled();
    fireEvent(link, new MouseEvent("auxclick", { bubbles: true, button: 1 }));
    expect(trackEvent).toHaveBeenCalledTimes(1);
  });

  describe("once the link is on screen", () => {
    let notify: IntersectionObserverCallback = () => undefined;
    const sight = (intersectionRatio: number) =>
      act(() => notify([{ isIntersecting: intersectionRatio > 0, intersectionRatio } as IntersectionObserverEntry], {} as IntersectionObserver));

    const mockObserver = window.IntersectionObserver;
    beforeEach(() => {
      window.IntersectionObserver = class {
        constructor(callback: IntersectionObserverCallback) {
          notify = callback;
        }
        observe() {}
        disconnect() {}
      } as unknown as typeof IntersectionObserver;
    });
    afterEach(() => {
      window.IntersectionObserver = mockObserver;
    });

    it.each(SUPPORT_PLACEMENTS)("reports the %s link seen once, when half of it shows, as the denominator for clicks", (placement) => {
      render(<SupportLink placement={placement}>Support</SupportLink>);

      sight(0.2);
      expect(trackEvent).not.toHaveBeenCalled();
      sight(0.6);
      sight(1);

      expect(jest.mocked(trackEvent).mock.calls).toEqual([[{ name: "support_view", params: { placement } }]]);
    });

    it("counts the footer seen again on each page it stays mounted through", () => {
      const { rerender } = render(<SupportLink placement="footer">Support</SupportLink>);
      sight(1);

      pathname = "/contact-us";
      rerender(<SupportLink placement="footer">Support</SupportLink>);
      sight(1);

      expect(jest.mocked(trackEvent).mock.calls).toEqual([
        [{ name: "support_view", params: { placement: "footer" } }],
        [{ name: "support_view", params: { placement: "footer" } }],
      ]);
    });

    it("waits for a tab opened in the background to be shown", () => {
      const visibility = jest.spyOn(document, "visibilityState", "get").mockReturnValue("hidden");
      render(<SupportLink placement="footer">Support</SupportLink>);

      sight(1);
      expect(trackEvent).not.toHaveBeenCalled();

      visibility.mockReturnValue("visible");
      act(() => {
        document.dispatchEvent(new Event("visibilitychange"));
      });
      expect(jest.mocked(trackEvent).mock.calls).toEqual([[{ name: "support_view", params: { placement: "footer" } }]]);
    });
  });

  it.each([
    [0, false],
    [SUPPORT_MIN_ROUNDS - 1, false],
    [SUPPORT_MIN_ROUNDS, true],
    [200, true],
  ])("asks a player with %i finished rounds: %s", (rounds, asked) => {
    render(<SupportAsk placement="dashboard" rounds={rounds} />);
    expect(screen.queryByRole("link", { name: /Support (the game|us)/ }) !== null).toBe(asked);
  });

  it.each([
    ["the site footer", Footer],
    ["the Lab Paper footer", LabPaperFooter],
  ])("adds the link to %s next to the Telegram link", (_name, Component) => {
    render(<Component />);
    expect(screen.getByRole("link", { name: /Support (the game|us)/ })).toHaveAttribute("href", URL);
    expect(screen.getByRole("link", { name: "Telegram" })).toBeInTheDocument();
  });
});
