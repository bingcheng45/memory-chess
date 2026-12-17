import { fireEvent, render, screen } from "@testing-library/react";
import LearnShelf from "@/components/learn/LearnShelf";
import type { Shelf } from "@/lib/affiliate/shelves";

const SHELF: Shelf = {
  heading: "Books and gear",
  items: [
    { id: "book-one", title: "Book One", by: "Ann Author", why: "Drills the pattern.", href: "https://www.amazon.com/dp/AAA?tag=thememorychess-20" },
    { id: "set-two", title: "Set Two", by: "Maker Co", why: "Feels like a real board.", href: "https://www.amazon.com/dp/BBB?tag=thememorychess-20" },
  ],
};

let observers: { trigger: (ratio: number) => void; disconnect: jest.Mock }[];

beforeEach(() => {
  observers = [];
  window.IntersectionObserver = jest.fn((callback: IntersectionObserverCallback) => {
    const disconnect = jest.fn();
    observers.push({
      disconnect,
      trigger: (ratio) => callback([{ isIntersecting: ratio > 0, intersectionRatio: ratio } as IntersectionObserverEntry], {} as IntersectionObserver),
    });
    return { observe: jest.fn(), disconnect };
  }) as unknown as typeof IntersectionObserver;
  window.gtag = jest.fn();
});

afterEach(() => {
  Reflect.deleteProperty(window, "gtag");
  Reflect.deleteProperty(window, "IntersectionObserver");
});

const calls = () => (window.gtag as unknown as jest.Mock).mock.calls;

describe("LearnShelf", () => {
  it("draws the heading, each item and the disclosure", () => {
    render(<LearnShelf shelf={SHELF} />);

    expect(screen.getByRole("heading", { name: "Books and gear" })).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "Book One" });
    expect(link).toHaveAttribute("href", "https://www.amazon.com/dp/AAA?tag=thememorychess-20");
    expect(link).toHaveAttribute("rel", "sponsored nofollow noopener");
    expect(link).toHaveAttribute("target", "_blank");
    expect(screen.getByText("Ann Author. Drills the pattern.")).toBeInTheDocument();
    expect(screen.getByText("As an Amazon Associate, Memory Chess earns from qualifying purchases.")).toBeInTheDocument();
  });

  it("reports a click and a middle-click with the item id, and not a right-click", () => {
    render(<LearnShelf shelf={SHELF} />);

    fireEvent.click(screen.getByRole("link", { name: "Book One" }));
    fireEvent(screen.getByRole("link", { name: "Set Two" }), new MouseEvent("auxclick", { bubbles: true, button: 1 }));
    fireEvent(screen.getByRole("link", { name: "Set Two" }), new MouseEvent("auxclick", { bubbles: true, button: 2 }));

    expect(calls()).toEqual([
      ["event", "affiliate_click", { store: "amazon", placement: "shelf", item: "book-one" }],
      ["event", "affiliate_click", { store: "amazon", placement: "shelf", item: "set-two" }],
    ]);
  });

  it("reports one view once half the list is on screen", () => {
    render(<LearnShelf shelf={SHELF} />);

    observers[0].trigger(0.3);
    expect(calls()).toEqual([]);

    observers[0].trigger(0.6);

    expect(calls()).toEqual([["event", "affiliate_block_view", { store: "amazon", placement: "shelf" }]]);
    expect(observers[0].disconnect).toHaveBeenCalled();
  });

  it("draws nothing for an empty shelf", () => {
    const { container } = render(<LearnShelf shelf={{ heading: "Empty", items: [] as unknown as Shelf["items"] }} />);

    expect(container.innerHTML).toBe("");
  });
});
