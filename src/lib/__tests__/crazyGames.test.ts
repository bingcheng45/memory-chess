import { createStore } from "zustand/vanilla";
import { crazyGamesHeadScript, CRAZYGAMES_READY_GLOBAL, reportGameplay } from "../crazyGames";
import type { RoundPhase } from "../round/round";

const recorder = () => {
  const calls: string[] = [];
  return {
    calls,
    game: {
      loadingStop: () => calls.push("loadingStop"),
      gameplayStart: () => calls.push("gameplayStart"),
      gameplayStop: () => calls.push("gameplayStop"),
    },
  };
};

const rounds = (phase: RoundPhase) => createStore<{ round: { phase: RoundPhase } }>(() => ({ round: { phase } }));
const enter = (store: ReturnType<typeof rounds>, phase: RoundPhase) => store.setState({ round: { phase } });

describe("reportGameplay", () => {
  it("reports one start per round and a stop at the score", () => {
    const { calls, game } = recorder();
    const store = rounds("idle");
    reportGameplay(game, store);

    for (const phase of ["ready", "countdown", "study", "rebuild", "scored", "countdown", "study"] as const) enter(store, phase);

    expect(calls).toEqual(["loadingStop", "gameplayStart", "gameplayStop", "gameplayStart"]);
  });

  it("starts at once when the SDK is ready mid-round", () => {
    const { calls, game } = recorder();
    reportGameplay(game, rounds("study"));
    expect(calls).toEqual(["loadingStop", "gameplayStart"]);
  });

  it("stops reporting once unsubscribed", () => {
    const { calls, game } = recorder();
    const store = rounds("idle");
    reportGameplay(game, store)();
    enter(store, "study");
    expect(calls).toEqual(["loadingStop"]);
  });
});

describe("crazyGamesHeadScript", () => {
  const realFetch = window.fetch;
  afterEach(() => {
    window.fetch = realFetch;
    delete (window as unknown as Record<string, unknown>).CrazyGames;
    delete window[CRAZYGAMES_READY_GLOBAL];
  });

  const run = () => new Function(crazyGamesHeadScript())();

  it("fails a request to the site's API at once and passes any other request through", async () => {
    const passed: unknown[] = [];
    window.fetch = ((input: unknown) => {
      passed.push(input);
      return Promise.resolve({ ok: true } as Response);
    }) as typeof fetch;
    run();

    await expect(window.fetch("/api/game-stats", { method: "POST" })).rejects.toThrow("This build has no server");
    await expect(window.fetch(`${location.origin}/api/leaderboard`)).rejects.toThrow("This build has no server");
    await window.fetch("./sounds/move.mp3");
    expect(passed).toEqual(["./sounds/move.mp3"]);
  });

  it("resolves to null without the SDK", async () => {
    run();
    await expect(window[CRAZYGAMES_READY_GLOBAL]).resolves.toBeNull();
  });

  it("starts loading and resolves to the SDK on CrazyGames", async () => {
    const calls: string[] = [];
    const sdk = { environment: "uninitialized", init: async () => void (sdk.environment = "crazygames"), game: { loadingStart: () => calls.push("loadingStart") } };
    Object.assign(window, { CrazyGames: { SDK: sdk } });
    run();
    await expect(window[CRAZYGAMES_READY_GLOBAL]).resolves.toBe(sdk);
    expect(calls).toEqual(["loadingStart"]);
  });

  it("resolves to null where the SDK is disabled", async () => {
    const sdk = { environment: "uninitialized", init: async () => void (sdk.environment = "disabled"), game: { loadingStart: () => {} } };
    Object.assign(window, { CrazyGames: { SDK: sdk } });
    run();
    await expect(window[CRAZYGAMES_READY_GLOBAL]).resolves.toBeNull();
  });
});
