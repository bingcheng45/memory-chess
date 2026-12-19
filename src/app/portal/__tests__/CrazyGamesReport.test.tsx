import { act, render } from "@testing-library/react";
import { CRAZYGAMES_READY_GLOBAL } from "@/lib/crazyGames";
import { useGameStore } from "@/lib/store/gameStore";
import CrazyGamesReport from "../CrazyGamesReport";

afterEach(() => {
  delete window[CRAZYGAMES_READY_GLOBAL];
  act(() => useGameStore.setState({ round: { phase: "idle" } }));
});

it("reports loading and each round's play to CrazyGames once the CrazyGames build's SDK is ready", async () => {
  const calls: string[] = [];
  const game = { loadingStop: () => calls.push("loadingStop"), gameplayStart: () => calls.push("gameplayStart"), gameplayStop: () => calls.push("gameplayStop") };
  window[CRAZYGAMES_READY_GLOBAL] = Promise.resolve({ game });
  const { unmount } = render(<CrazyGamesReport />);
  await act(async () => {});

  act(() => useGameStore.setState({ round: { phase: "rebuild" } as never }));
  act(() => useGameStore.setState({ round: { phase: "idle" } }));
  unmount();
  act(() => useGameStore.setState({ round: { phase: "study" } as never }));

  expect(calls).toEqual(["loadingStop", "gameplayStart", "gameplayStop"]);
});
