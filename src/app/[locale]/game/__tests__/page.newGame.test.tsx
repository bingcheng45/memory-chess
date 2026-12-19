import { act, fireEvent, render, screen } from "@/test-utils/intl";
import GamePage from "@/app/[locale]/game/page";
import { useGameStore } from "@/lib/store/gameStore";

// Screen swaps wait for the next paint in the browser (afterNextPaint.test.ts); here they run at once.
jest.mock("@/lib/utils/afterNextPaint", () => ({ afterNextPaint: (task: () => void) => task() }));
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

beforeEach(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  useGameStore.getState().resetGame();
  useGameStore.setState({ lastSettings: null });
  localStorage.clear();
  jest.restoreAllMocks();
});

describe("GamePage new game after a round", () => {
  it("reopens the configuration on the settings just played", () => {
    render(<GamePage />);

    fireEvent.click(screen.getByRole("button", { name: /Hard/ }));
    fireEvent.click(screen.getByRole("button", { name: "Start round" }));
    act(() => useGameStore.getState().endCountdown());
    fireEvent.click(screen.getByRole("button", { name: "Hide board" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    fireEvent.click(screen.getByRole("button", { name: "Change settings" }));

    expect(screen.getByRole("button", { name: /Hard/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /Medium/ })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByLabelText("Number of pieces")).toHaveTextContent("12");
    expect(screen.getByLabelText("Memorization time")).toHaveTextContent("8s");
  });

  it.each([
    ["study", () => {}],
    ["rebuild", () => fireEvent.click(screen.getByRole("button", { name: "Hide board" }))],
  ])("leaves a round in %s for the configuration, unscored", (phase, reach) => {
    render(<GamePage />);
    fireEvent.click(screen.getByRole("button", { name: "Start round" }));
    act(() => useGameStore.getState().endCountdown());
    reach();
    const before = useGameStore.getState().round.phase;
    const rounds = useGameStore.getState().history.length;

    fireEvent.click(screen.getByRole("button", { name: "Leave the round" }));

    expect(before).toBe(phase);
    expect(useGameStore.getState().round.phase).toBe("idle");
    expect(useGameStore.getState().history).toHaveLength(rounds);
    expect(screen.getByRole("button", { name: "Start round" })).toBeEnabled();
  });
});
