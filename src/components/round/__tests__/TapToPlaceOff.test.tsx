import { useReducer } from "react";
import { fireEvent, renderWithIntl, screen } from "@/test-utils/intl";
import { labPositionFromFen, roundReducer, type RoundAction, type RoundState } from "@/lib/round/round";
import { RoundBoard, RoundPalette } from "@/components/round/RoundBoard";

jest.mock("@/components/round/tapToPlace", () => ({ TAP_TO_PLACE_ENABLED: false }));
jest.mock("@/lib/analytics/events", () => ({ ...jest.requireActual("@/lib/analytics/events"), trackEvent: jest.fn() }));

function Round() {
  const config = { pieceCount: 4, studyMs: 5000, source: "game_form" } as const;
  const start: RoundAction = { type: "start", config, target: labPositionFromFen("8/8/8/8/8/8/8/4K3"), now: 0 };
  const initial = [start, { type: "studyEnded", now: 1000 } as RoundAction].reduce<RoundState>(roundReducer, { phase: "idle" });
  const [state, dispatch] = useReducer(roundReducer, initial);
  return (
    <>
      <RoundBoard state={state} dispatch={dispatch} copy="game.round" />
      <RoundPalette state={state} dispatch={dispatch} copy="game.round" />
    </>
  );
}

const knight = () => screen.getByRole("button", { name: /^white knight, \d+ left$/ });

describe("with tap to place turned off", () => {
  it("ignores a tap on a palette piece, so a tap on a square puts nothing down", () => {
    renderWithIntl(<Round />);

    fireEvent.click(knight(), { detail: 1 });
    fireEvent.click(screen.getByRole("button", { name: "b1, empty" }), { detail: 1 });

    expect(knight()).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "b1, empty" })).toBeInTheDocument();
  });

  it("still selects from the keyboard, which has no other way to place", () => {
    renderWithIntl(<Round />);

    fireEvent.click(knight(), { detail: 0 });
    fireEvent.click(screen.getByRole("button", { name: "b1, empty" }), { detail: 0 });

    expect(screen.getByRole("button", { name: "b1, white knight" })).toBeInTheDocument();
  });
});
