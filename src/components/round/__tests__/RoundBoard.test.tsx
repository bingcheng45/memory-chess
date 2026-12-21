import { useReducer } from "react";
import { act, fireEvent, renderWithIntl, screen } from "@/test-utils/intl";
import { BOARD_SQUARES, type SquareName } from "@/lib/game/board";
import { labPositionFromFen, roundReducer, type RoundAction, type RoundState } from "@/lib/round/round";
import { RefusalAnnouncement, RoundBoard, RoundPalette } from "@/components/round/RoundBoard";
import { ReadoutCard } from "@/components/round/ReadoutCard";
import { trackEvent } from "@/lib/analytics/events";

jest.mock("@/lib/analytics/events", () => ({ ...jest.requireActual("@/lib/analytics/events"), trackEvent: jest.fn() }));

if (!("PointerEvent" in window)) {
  class PointerEventPolyfill extends MouseEvent {
    readonly pointerId: number;
    readonly pointerType: string;
    readonly isPrimary: boolean;
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 1;
      this.pointerType = init.pointerType ?? "mouse";
      this.isPrimary = init.isPrimary ?? true;
    }
  }
  Object.assign(window, { PointerEvent: PointerEventPolyfill });
}

function rebuilding(...actions: RoundAction[]): RoundState {
  const config = { pieceCount: 4, studyMs: 5000, source: "game_form" } as const;
  const start: RoundAction = { type: "start", config, target: labPositionFromFen("8/8/8/8/8/8/8/4K3"), now: 0 };
  return [start, { type: "studyEnded", now: 1000 } as RoundAction, ...actions].reduce(roundReducer, { phase: "idle" });
}

function Round({ initial }: { initial: RoundState }) {
  const [state, dispatch] = useReducer(roundReducer, initial);
  return (
    <>
      <RoundBoard state={state} dispatch={dispatch} copy="game.round" />
      <RoundPalette state={state} dispatch={dispatch} copy="game.round" />
      <button type="button" onClick={() => dispatch({ type: "submit", now: 9000 })}>
        Submit
      </button>
      <p aria-live="polite" data-testid="live">
        Board cleared.
        <RefusalAnnouncement state={state} copy="game.round" />
      </p>
    </>
  );
}

/** Squares sit 10px apart along x at y = 0; any other point is off the board. */
const pointOf = (square: SquareName) => ({ clientX: BOARD_SQUARES.indexOf(square) * 10 + 5, clientY: 5 });
const OFF_BOARD = { clientX: 5, clientY: 900 };

// A drag's release holds back the next click until the next press; press once so it never reaches the next test.
afterEach(() => fireEvent.pointerDown(document.body));

beforeEach(() => {
  Object.assign(document, {
    elementFromPoint: (x: number, y: number) =>
      y < 10 ? document.querySelector(`[data-coordinate="${BOARD_SQUARES[Math.floor(x / 10)]}"]`) : document.body,
  });
});

const cell = (square: SquareName) => document.querySelector(`[data-coordinate="${square}"]`) as HTMLElement;
const palette = (name: string) => screen.getByRole("button", { name: new RegExp(`^${name}, \\d+ left$`) });

function drag(from: HTMLElement, path: { clientX: number; clientY: number }[]) {
  const [start, ...rest] = path;
  const init = { pointerId: 7, isPrimary: true, button: 0, pointerType: "mouse" };
  fireEvent.pointerDown(from, { ...init, ...start });
  for (const point of rest) fireEvent.pointerMove(from, { ...init, ...point });
  fireEvent.pointerUp(from, { ...init, ...rest.at(-1) });
}

describe("the palette inventory", () => {
  it("names each piece with what is left of it", () => {
    renderWithIntl(<Round initial={rebuilding({ type: "select", piece: { color: "white", type: "knight" } }, { type: "tapSquare", square: "b1", now: 2000 })} />);

    expect(palette("white knight")).toHaveAccessibleName("white knight, 1 left");
    expect(palette("white pawn")).toHaveAccessibleName("white pawn, 8 left");
    expect(palette("white knight")).not.toHaveAttribute("data-used-up");
  });

  it("greys out a used-up piece, keeps it in the tab order and says why when a third knight is tried", () => {
    renderWithIntl(<Round initial={rebuilding()} />);

    fireEvent.click(palette("white knight"));
    fireEvent.click(cell("b1"));
    fireEvent.click(cell("g1"));
    fireEvent.click(cell("e4"));

    const knight = screen.getByRole("button", { name: "white knight, 0 left" });
    // Pressing it still selects it, so it is not announced as disabled; its name says none are left.
    expect(knight).toHaveAttribute("data-used-up");
    expect(knight).not.toHaveAttribute("aria-disabled");
    expect(knight).toHaveAttribute("aria-pressed", "true");
    expect(knight).not.toBeDisabled();
    expect(cell("e4")).toHaveAccessibleName("e4, empty");
    expect(screen.getByTestId("live")).toHaveTextContent("Board cleared. Both white knights are on the board.");
    expect(screen.getByText("Both white knights are on the board.", { selector: "p" })).toBeInTheDocument();
  });

  it("explains a used-up king when its greyed button is pressed", () => {
    renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "white", type: "king" }, square: "e1", now: 2000 })} />);

    fireEvent.click(screen.getByRole("button", { name: "white king, 0 left" }));

    expect(screen.getByTestId("live")).toHaveTextContent("The white king is already on the board.");
  });

  it("takes the message off the screen after a few seconds", () => {
    jest.useFakeTimers();
    renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "black", type: "queen" }, square: "d8", now: 2000 })} />);

    fireEvent.click(screen.getByRole("button", { name: "black queen, 0 left" }));
    expect(screen.getByText("The black queen is already on the board.", { selector: "p" })).toBeInTheDocument();
    act(() => {
      jest.advanceTimersByTime(4000);
    });

    expect(screen.queryByText("The black queen is already on the board.", { selector: "p" })).not.toBeInTheDocument();
    jest.useRealTimers();
  });
});

describe("drag and drop", () => {
  it("places a palette piece dragged onto a square", () => {
    renderWithIntl(<Round initial={rebuilding()} />);

    drag(palette("white knight"), [{ clientX: 300, clientY: 600 }, { clientX: 320, clientY: 560 }, pointOf("f3")]);

    expect(cell("f3")).toHaveAccessibleName("f3, white knight");
    expect(palette("white knight")).toHaveAccessibleName("white knight, 1 left");
  });

  it("places a palette piece released on a square before any move was heard", () => {
    renderWithIntl(<Round initial={rebuilding()} />);
    const init = { pointerId: 7, isPrimary: true, button: 0, pointerType: "mouse" };

    fireEvent.pointerDown(palette("white knight"), { ...init, clientX: 300, clientY: 600 });
    fireEvent.pointerUp(palette("white knight"), { ...init, ...pointOf("f3") });
    fireEvent.click(palette("white knight"));

    expect(cell("f3")).toHaveAccessibleName("f3, white knight");
    expect(palette("white knight")).toHaveAccessibleName("white knight, 1 left");
    expect(palette("white knight")).toHaveAttribute("aria-pressed", "false");
  });

  it("moves a board piece released on another square before any move was heard", () => {
    renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "white", type: "king" }, square: "a8", now: 2000 })} />);
    const init = { pointerId: 7, isPrimary: true, button: 0, pointerType: "mouse" };

    fireEvent.pointerDown(cell("a8"), { ...init, ...pointOf("a8") });
    fireEvent.pointerUp(cell("a8"), { ...init, ...pointOf("d8") });
    fireEvent.click(cell("a8"));

    expect(cell("d8")).toHaveAccessibleName("d8, white king");
    expect(cell("a8")).toHaveAccessibleName("a8, empty");
    expect(palette("white king")).toHaveAttribute("aria-pressed", "false");
  });

  it("refuses to drag a used-up piece and says why", () => {
    const initial = rebuilding(
      { type: "place", piece: { color: "white", type: "king" }, square: "e1", now: 2000 },
    );
    renderWithIntl(<Round initial={initial} />);

    const king = screen.getByRole("button", { name: "white king, 0 left" });
    const init = { pointerId: 8, isPrimary: true, button: 0, pointerType: "mouse" };

    fireEvent.pointerDown(king, { ...init, clientX: 300, clientY: 600 });
    fireEvent.pointerMove(king, { ...init, ...pointOf("e4") });
    expect(document.querySelector(".lab-drag-ghost")).toBeNull();
    expect(cell("e4")).not.toHaveAttribute("data-drop-target");
    fireEvent.pointerUp(king, { ...init, ...pointOf("e4") });

    expect(cell("e4")).toHaveAccessibleName("e4, empty");
    expect(screen.getByTestId("live")).toHaveTextContent("The white king is already on the board.");
  });

  it("moves a placed piece dragged to another square", () => {
    renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "black", type: "rook" }, square: "a8", now: 2000 })} />);

    drag(cell("a8"), [pointOf("a8"), pointOf("c8"), pointOf("h8")]);

    expect(cell("a8")).toHaveAccessibleName("a8, empty");
    expect(cell("h8")).toHaveAccessibleName("h8, black rook");
  });

  it("replaces the piece it is dropped on, as a tap with a selected piece does", () => {
    const initial = rebuilding(
      { type: "place", piece: { color: "black", type: "rook" }, square: "a8", now: 2000 },
      { type: "place", piece: { color: "white", type: "pawn" }, square: "c8", now: 2100 },
    );
    renderWithIntl(<Round initial={initial} />);

    drag(cell("a8"), [pointOf("a8"), pointOf("c8")]);

    expect(cell("c8")).toHaveAccessibleName("c8, black rook");
    expect(palette("white pawn")).toHaveAccessibleName("white pawn, 8 left");
  });

  it("removes a placed piece dragged off the board", () => {
    renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "black", type: "rook" }, square: "a8", now: 2000 })} />);

    drag(cell("a8"), [pointOf("a8"), OFF_BOARD]);

    expect(cell("a8")).toHaveAccessibleName("a8, empty");
    expect(palette("black rook")).toHaveAccessibleName("black rook, 2 left");
  });

  describe("released on the board's own border", () => {
    const ON_BORDER = { clientX: -1, clientY: 5 };
    afterEach(() => jest.restoreAllMocks());
    beforeEach(() => {
      const squares = document.elementFromPoint.bind(document);
      jest.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
        const board = this.matches(".lab-board");
        return { left: 0, top: 0, right: board ? 80 : 0, bottom: board ? 10 : 0, width: 0, height: 0, x: 0, y: 0, toJSON: () => ({}) };
      });
      Object.assign(document, {
        elementFromPoint: (x: number, y: number) => (x < 0 && y < 10 ? document.querySelector(".lab-board") : squares(x, y)),
      });
    });

    it("places a palette piece on the nearest square instead of dropping it", () => {
      renderWithIntl(<Round initial={rebuilding()} />);

      drag(palette("white knight"), [{ clientX: 300, clientY: 600 }, { clientX: 20, clientY: 40 }, ON_BORDER]);

      expect(cell("a8")).toHaveAccessibleName("a8, white knight");
    });

    it("keeps a placed piece on the board instead of removing it", () => {
      renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "black", type: "rook" }, square: "d8", now: 2000 })} />);

      drag(cell("d8"), [pointOf("d8"), pointOf("b8"), ON_BORDER]);

      expect(cell("a8")).toHaveAccessibleName("a8, black rook");
      expect(palette("black rook")).toHaveAccessibleName("black rook, 1 left");
    });
  });

  it("puts everything back when Escape cancels the drag, and the release is not a tap", () => {
    renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "black", type: "rook" }, square: "a8", now: 2000 })} />);
    const init = { pointerId: 3, isPrimary: true, button: 0 };

    fireEvent.pointerDown(cell("a8"), { ...init, ...pointOf("a8") });
    fireEvent.pointerMove(cell("a8"), { ...init, ...pointOf("d8") });
    expect(cell("d8")).toHaveAttribute("data-drop-target");
    expect(document.querySelector(".lab-drag-ghost")).not.toBeNull();
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.pointerUp(cell("a8"), { ...init, ...pointOf("d8") });
    fireEvent.click(cell("a8"));

    expect(cell("a8")).toHaveAccessibleName("a8, black rook");
    expect(cell("d8")).not.toHaveAttribute("data-drop-target");
    expect(document.querySelector(".lab-drag-ghost")).toBeNull();
  });

  it("restores the board when the browser cancels the pointer", () => {
    renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "black", type: "rook" }, square: "a8", now: 2000 })} />);
    const init = { pointerId: 4, isPrimary: true, button: 0 };

    fireEvent.pointerDown(cell("a8"), { ...init, ...pointOf("a8") });
    fireEvent.pointerMove(cell("a8"), { ...init, ...pointOf("d8") });
    fireEvent.pointerCancel(cell("a8"), init);

    expect(cell("a8")).toHaveAccessibleName("a8, black rook");
    expect(cell("d8")).toHaveAccessibleName("d8, empty");
    expect(document.querySelector(".lab-drag-ghost")).toBeNull();
  });

  it("with a finger, drops the piece where its ghost rides, above the finger", () => {
    renderWithIntl(<Round initial={rebuilding()} />);
    const init = { pointerId: 9, isPrimary: true, button: 0, pointerType: "touch" };
    // jsdom lays out nothing, so the ghost takes its 48px fallback and rides about 55px above the finger.
    const fingerBelow = (square: SquareName) => ({ clientX: pointOf(square).clientX, clientY: pointOf(square).clientY + 55 });

    fireEvent.pointerDown(palette("white queen"), { ...init, clientX: 300, clientY: 600 });
    fireEvent.pointerMove(palette("white queen"), { ...init, ...fingerBelow("d1") });
    fireEvent.pointerUp(palette("white queen"), { ...init, ...fingerBelow("d1") });

    expect(cell("d1")).toHaveAccessibleName("d1, white queen");
  });

  it("cancels when the pointer capture is lost mid-drag and no release follows, and the next press drags again", () => {
    jest.useFakeTimers();
    renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "black", type: "rook" }, square: "a8", now: 2000 })} />);
    const init = { pointerId: 5, isPrimary: true, button: 0 };

    fireEvent.pointerDown(cell("a8"), { ...init, ...pointOf("a8") });
    fireEvent.pointerMove(cell("a8"), { ...init, ...pointOf("d8") });
    fireEvent.lostPointerCapture(cell("a8"), init);
    act(() => {
      jest.advanceTimersByTime(300);
    });
    expect(document.querySelector(".lab-drag-ghost")).toBeNull();
    drag(cell("a8"), [pointOf("a8"), pointOf("e8")]);

    expect(cell("e8")).toHaveAccessibleName("e8, black rook");
    jest.useRealTimers();
  });

  it("drops a piece whose release arrives just after the browser reported the capture lost", () => {
    renderWithIntl(<Round initial={rebuilding()} />);
    const init = { pointerId: 6, isPrimary: true, button: 0, pointerType: "mouse" };

    fireEvent.pointerDown(palette("white king"), { ...init, clientX: 300, clientY: 600 });
    fireEvent.pointerMove(palette("white king"), { ...init, ...pointOf("c3") });
    fireEvent.lostPointerCapture(palette("white king"), init);
    fireEvent.pointerUp(palette("white king"), { ...init, ...pointOf("c3") });

    expect(cell("c3")).toHaveAccessibleName("c3, white king");
    expect(document.querySelector(".lab-drag-ghost")).toBeNull();
  });

  it("treats a press on a placed piece that barely moves as a tap, which lifts it", () => {
    renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "white", type: "bishop" }, square: "c1", now: 2000 })} />);

    drag(cell("c1"), [pointOf("c1"), { clientX: pointOf("c1").clientX + 3, clientY: 7 }]);
    fireEvent.click(cell("c1"));

    expect(cell("c1")).toHaveAccessibleName("c1, empty");
    expect(document.querySelector(".lab-drag-ghost")).toBeNull();
  });

  it("swallows the click a drag's release sends to the square it started on", () => {
    renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "black", type: "rook" }, square: "a8", now: 2000 })} />);

    fireEvent.click(palette("white pawn"));
    drag(cell("a8"), [pointOf("a8"), pointOf("b8")]);
    fireEvent.click(cell("a8"));

    expect(cell("b8")).toHaveAccessibleName("b8, black rook");
    expect(cell("a8")).toHaveAccessibleName("a8, empty");
  });
});

describe("a drag whose piece stops being draggable before the release", () => {
  const mouse = { pointerId: 12, isPrimary: true, button: 0, pointerType: "mouse" };
  const traces = () => ({
    ghost: document.querySelector(".lab-drag-ghost") !== null,
    dropTarget: document.querySelector("[data-drop-target]")?.getAttribute("data-coordinate") ?? null,
    lifted: document.querySelector("[data-lifted]")?.getAttribute("data-coordinate") ?? null,
  });
  const settled = { ghost: false, dropTarget: null, lifted: null };

  it("ends when the round is submitted from the keyboard mid-drag", () => {
    renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "black", type: "rook" }, square: "a8", now: 2000 })} />);

    fireEvent.pointerDown(cell("a8"), { ...mouse, ...pointOf("a8") });
    fireEvent.pointerMove(cell("a8"), { ...mouse, ...pointOf("d8") });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(traces()).toEqual(settled);
    fireEvent.pointerMove(cell("a8"), { ...mouse, ...pointOf("e8") });
    fireEvent.pointerUp(cell("a8"), { ...mouse, ...pointOf("e8") });

    expect(traces()).toEqual(settled);
    expect(cell("a8")).toHaveAccessibleName("a8, black rook");
  });

  it("ends on the release when a key lifts the piece mid-drag", () => {
    renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "black", type: "rook" }, square: "a8", now: 2000 })} />);

    fireEvent.pointerDown(cell("a8"), { ...mouse, ...pointOf("a8") });
    fireEvent.pointerMove(cell("a8"), { ...mouse, ...pointOf("d8") });
    fireEvent.click(cell("a8"));
    fireEvent.pointerUp(cell("a8"), { ...mouse, ...pointOf("d8") });

    expect(traces()).toEqual(settled);
    expect(cell("d8")).toHaveAccessibleName("d8, empty");
    drag(palette("white pawn"), [{ clientX: 300, clientY: 600 }, pointOf("c8")]);
    expect(cell("c8")).toHaveAccessibleName("c8, white pawn");
    expect(traces()).toEqual(settled);
  });
});

describe("a finger on a placed piece, with another piece selected", () => {
  const finger = { pointerId: 11, isPrimary: true, button: 0, pointerType: "touch" };
  // A phone sends the click for a tap in a task of its own, after the release.
  const browserClickLater = () => act(() => new Promise((resolve) => setTimeout(resolve, 50)));

  function press(square: SquareName, dx: number) {
    const start = pointOf(square);
    const end = { clientX: start.clientX + dx, clientY: start.clientY };
    fireEvent.pointerDown(cell(square), { ...finger, ...start });
    fireEvent.pointerMove(cell(square), { ...finger, ...end });
    fireEvent.pointerUp(cell(square), { ...finger, ...end });
  }

  it("counts a 10px wobble as one tap, which puts the selected piece there", async () => {
    renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "black", type: "rook" }, square: "c8", now: 2000 })} />);
    fireEvent.click(palette("white pawn"));

    press("c8", 10);
    await browserClickLater();
    fireEvent.click(cell("c8"));

    expect(cell("c8")).toHaveAccessibleName("c8, white pawn");
    expect(cell("d8")).toHaveAccessibleName("d8, empty");
  });

  it("counts a 24px slide as one drag, and swallows the click that arrives after it", async () => {
    renderWithIntl(<Round initial={rebuilding({ type: "place", piece: { color: "black", type: "rook" }, square: "c8", now: 2000 })} />);
    fireEvent.click(palette("white pawn"));

    press("c8", 24);
    await browserClickLater();
    fireEvent.click(cell("c8"));

    expect(cell("e8")).toHaveAccessibleName("e8, black rook");
    expect(cell("c8")).toHaveAccessibleName("c8, empty");
  });
});

describe("the scored board", () => {
  function scored(...placements: [string, string, SquareName][]): RoundState {
    const config = { pieceCount: 3, studyMs: 5000, source: "game_form" } as const;
    const target = labPositionFromFen("8/8/b7/8/8/8/8/4K3");
    const placing = placements.flatMap(([color, type, square]): RoundAction[] => [
      { type: "select", piece: { color, type } } as RoundAction,
      { type: "tapSquare", square, now: 2000 },
    ]);
    return [
      { type: "start", config, target, now: 0 } as RoundAction,
      { type: "studyEnded", now: 1000 } as RoundAction,
      ...placing,
      { type: "submit", now: 9000 } as RoundAction,
    ].reduce(roundReducer, { phase: "idle" });
  }

  const pieceStates = (square: SquareName) =>
    [...cell(square).querySelectorAll(".lab-piece")].map((piece) => piece.getAttribute("data-state"));

  it("splits a square where a wrong piece covers the one that belonged, and names both", () => {
    renderWithIntl(<RoundBoard state={scored(["white", "king", "e1"], ["black", "rook", "a6"])} dispatch={() => {}} copy="game.round" />);

    expect(cell("a6")).toHaveAttribute("data-split", "");
    expect(pieceStates("a6")).toEqual(["placed", "answer"]);
    expect(cell("a6")).toHaveAccessibleName("a6, black rook, should be black bishop");
    expect(cell("e1")).not.toHaveAttribute("data-split");
    expect(pieceStates("e1")).toEqual(["on"]);
  });

  it("leaves a missed square and a piece on an empty square unsplit", () => {
    renderWithIntl(<RoundBoard state={scored(["white", "king", "e2"])} dispatch={() => {}} copy="game.round" />);

    expect(document.querySelector("[data-split]")).toBeNull();
    expect(pieceStates("a6")).toEqual(["ghost"]);
    expect(pieceStates("e2")).toEqual(["on"]);
    expect(cell("e2")).toHaveAccessibleName("e2, white king");
  });

  it("shows each side of the round on its own named board, with no ghost or split square", () => {
    const state = scored(["black", "rook", "a6"], ["white", "king", "e2"]);
    renderWithIntl(
      <>
        <RoundBoard state={state} dispatch={() => {}} copy="game.round" lens="placed" label="Your board" />
        <RoundBoard state={state} dispatch={() => {}} copy="game.round" lens="target" label="The position" />
      </>,
    );
    const marks = (board: string) =>
      ["a6", "e1", "e2"].map((square) => {
        const node = screen.getByRole("group", { name: board }).querySelector(`[data-coordinate="${square}"]`);
        return [node?.getAttribute("data-mark") ?? null, [...(node?.querySelectorAll(".lab-piece") ?? [])].map((piece) => piece.getAttribute("data-state"))];
      });

    expect(marks("Your board")).toEqual([["wrong", ["on"]], [null, []], ["wrong", ["on"]]]);
    expect(marks("The position")).toEqual([["miss", ["on"]], ["miss", ["on"]], [null, []]]);
    expect(document.querySelector("[data-split]")).toBeNull();
  });

  it("adds the split square to the legend only when the board has one", () => {
    const expected = { pieceCount: 3, studyMs: 5000 };
    const { unmount } = renderWithIntl(
      <ReadoutCard state={scored(["black", "rook", "a6"])} copy="game.round" expected={expected} />,
    );
    expect(screen.getByText("wrong piece: yours top left, correct bottom right")).toBeInTheDocument();
    unmount();

    renderWithIntl(<ReadoutCard state={scored(["white", "king", "e1"])} copy="game.round" expected={expected} />);
    expect(screen.queryByText("wrong piece: yours top left, correct bottom right")).toBeNull();
  });
});

describe("a tapped placement", () => {
  afterEach(() => jest.restoreAllMocks());

  it("puts the selected piece on the square and stamps it with the moment of the tap", () => {
    const reducer = jest.fn(roundReducer);
    function Watched() {
      const [state, dispatch] = useReducer(reducer, rebuilding({ type: "select", piece: { color: "white", type: "rook" } }));
      return <RoundBoard state={state} dispatch={dispatch} copy="game.round" />;
    }
    renderWithIntl(<Watched />);
    jest.spyOn(performance, "now").mockReturnValue(2500);

    fireEvent.click(cell("a1"));

    expect(cell("a1")).toHaveAccessibleName("a1, white rook");
    const placed = reducer.mock.results.at(-1)?.value as RoundState;
    expect(placed.phase === "rebuild" && placed.log.placements).toEqual([[1500, 56, "R"]]);
  });
});

describe("placement events", () => {
  const sent = () => jest.mocked(trackEvent).mock.calls.map(([event]) => event);
  const paint = () => act(() => jest.runAllTimers());
  beforeEach(() => {
    jest.useFakeTimers();
    jest.mocked(trackEvent).mockClear();
  });
  afterEach(() => jest.useRealTimers());

  it("sends how each piece reached the board once the tap has painted, and nothing for a lift", () => {
    renderWithIntl(<Round initial={rebuilding()} />);

    fireEvent.click(palette("white knight"));
    fireEvent.click(cell("b1"));
    fireEvent.click(cell("c3"));
    fireEvent.click(palette("white knight"));
    fireEvent.click(cell("b1"));
    drag(palette("black queen"), [{ clientX: 300, clientY: 600 }, { clientX: 320, clientY: 560 }, pointOf("d8")]);
    expect(sent()).toEqual([]);
    paint();

    expect(sent().filter((event) => event.name === "piece_place")).toEqual([
      { name: "piece_place", params: { method: "tap", device: "pointer" } },
      { name: "piece_place", params: { method: "tap", device: "pointer" } },
      { name: "piece_place", params: { method: "drag", device: "pointer" } },
    ]);
    expect(cell("b1")).toHaveAccessibleName("b1, empty");
  });

  it("names a touch screen as touch", () => {
    const coarse = jest.mocked(window.matchMedia).getMockImplementation();
    jest.mocked(window.matchMedia).mockImplementation((query) => ({ ...coarse!(query), matches: query === "(pointer: coarse)" }));
    renderWithIntl(<Round initial={rebuilding()} />);

    fireEvent.click(palette("white rook"));
    fireEvent.click(cell("a1"));
    jest.mocked(window.matchMedia).mockImplementation(coarse);
    paint();

    expect(sent()).toEqual([
      { name: "tap_to_place_select", params: { device: "touch" } },
      { name: "piece_place", params: { method: "tap", device: "touch" } },
    ]);
  });

  it("sends the first selection of a round once, however many pieces are picked after it", () => {
    renderWithIntl(<Round initial={rebuilding()} />);

    fireEvent.click(palette("white knight"));
    fireEvent.click(palette("white knight"));
    fireEvent.click(palette("black queen"));
    paint();

    expect(sent()).toEqual([{ name: "tap_to_place_select", params: { device: "pointer" } }]);
  });
});
