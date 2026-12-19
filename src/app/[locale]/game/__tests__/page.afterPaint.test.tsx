import { act, fireEvent, render, screen } from "@/test-utils/intl";
import GamePage from "@/app/[locale]/game/page";
import { useGameStore } from "@/lib/store/gameStore";

// Holds each screen swap until the test lets the "paint" happen.
const queued: Array<() => void> = [];
jest.mock("@/lib/utils/afterNextPaint", () => ({ afterNextPaint: (task: () => void) => queued.push(task) }));
jest.mock("@/lib/lab/recordRound", () => ({ recordLabRound: jest.fn(() => Promise.resolve(true)) }));
jest.mock("@/lib/utils/soundEffects", () => ({
  ...jest.requireActual("@/lib/utils/soundEffects"),
  playSound: jest.fn(),
  stopTimerSound: jest.fn(),
}));
jest.mock("@/i18n/navigation", () => ({
  usePathname: () => "/game",
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));

const paint = () =>
  act(() => {
    queued.splice(0).forEach((task) => task());
  });

beforeEach(() => {
  queued.length = 0;
  jest.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  useGameStore.getState().resetGame();
  localStorage.clear();
  jest.restoreAllMocks();
});

describe("GamePage screen swaps after the tap paints", () => {
  it("starts the round only once the Start round tap has painted, and once for a double tap", () => {
    render(<GamePage />);
    const start = screen.getByRole("button", { name: "Start round" });

    fireEvent.click(start);
    fireEvent.click(start);
    expect(useGameStore.getState().round.phase).toBe("idle");

    paint();
    expect(useGameStore.getState().round.phase).toBe("countdown");
    expect(queued).toHaveLength(0);
  });

  it("stops the placing time at the Submit tap, not when the result is built", () => {
    render(<GamePage />);
    fireEvent.click(screen.getByRole("button", { name: "Start round" }));
    paint();
    act(() => useGameStore.getState().endCountdown());
    fireEvent.click(screen.getByRole("button", { name: "Hide board" }));
    paint();
    const rebuild = useGameStore.getState().round;
    if (rebuild.phase !== "rebuild") throw new Error(`expected rebuild, got ${rebuild.phase}`);

    const tappedAt = performance.now();
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(useGameStore.getState().round.phase).toBe("rebuild");

    const later = jest.spyOn(performance, "now").mockReturnValue(tappedAt + 5000);
    paint();
    later.mockRestore();

    const scored = useGameStore.getState().round;
    if (scored.phase !== "scored") throw new Error(`expected scored, got ${scored.phase}`);
    expect(scored.rebuildMs).toBeLessThan(5000);
  });

  it("drops the swap when the page is left before it paints", () => {
    const { unmount } = render(<GamePage />);
    fireEvent.click(screen.getByRole("button", { name: "Start round" }));
    unmount();

    paint();
    expect(useGameStore.getState().round.phase).toBe("idle");
  });
});
