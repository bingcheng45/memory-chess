/* eslint-disable @next/next/no-html-link-for-pages -- the guard is tested on the plain anchors a page can contain */
import { fireEvent, render, screen } from "@testing-library/react";
import { leavesGame, PortalProvider, usePortal } from "../portal";

const ORIGIN = "https://thememorychess.com";

describe("leavesGame", () => {
  it.each([
    ["https://ko-fi.com/someone", true],
    ["https://x.com/TheMemoryChess", true],
    ["/leaderboard?player=a", true],
    ["/daily", true],
    ["/learn/chess-memory-training", true],
    ["/", true],
    ["/game?pieces=8&memorize=10", false],
    ["/game", false],
    // A file the page saves, such as the record download.
    ["blob:https://thememorychess.com/1f0c2c1e-aaaa-bbbb-cccc-000000000000", false],
    ["blob:https://elsewhere.example/1f0c2c1e-aaaa-bbbb-cccc-000000000000", true],
  ])("%s -> %s", (href, leaves) => {
    expect(leavesGame(href, ORIGIN)).toBe(leaves);
  });
});

describe("PortalProvider", () => {
  const Probe = () => <span>{usePortal() ? "portal" : "site"}</span>;

  it("tells the game it is in the portal", () => {
    render(
      <PortalProvider>
        <Probe />
      </PortalProvider>,
    );
    expect(screen.getByText("portal")).toBeInTheDocument();
  });

  it("is not the portal without it", () => {
    render(<Probe />);
    expect(screen.getByText("site")).toBeInTheDocument();
  });

  it("stops a click on a link that leaves the game, and lets a game link through", () => {
    render(
      <PortalProvider>
        <a href="/leaderboard">Leaderboard</a>
        <a href="https://ko-fi.com/someone">Support</a>
        <a href="/game?pieces=8">Next round</a>
      </PortalProvider>,
    );

    // fireEvent returns false when the click's default action was cancelled.
    expect(fireEvent.click(screen.getByText("Leaderboard"))).toBe(false);
    expect(fireEvent.click(screen.getByText("Support"))).toBe(false);
    expect(fireEvent.click(screen.getByText("Next round"))).toBe(true);
  });
});
