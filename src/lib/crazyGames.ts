import type { RoundPhase } from "./round/round";

/**
 * The CrazyGames build (npm run build:crazygames) loads the CrazyGames SDK in its page head and sets this global to
 * the SDK once it is ready, or to null when the page is not on CrazyGames. The site and /portal never set it, so the
 * game reports nothing there.
 */
export const CRAZYGAMES_READY_GLOBAL = "memoryChessCrazyGames";

export const CRAZYGAMES_SDK_URL = "https://sdk.crazygames.com/crazygames-sdk-v3.js";

/** The part of the SDK's game module this build calls. */
export interface CrazyGamesGame {
  gameplayStart(): void;
  gameplayStop(): void;
  loadingStop(): void;
}

declare global {
  interface Window {
    [CRAZYGAMES_READY_GLOBAL]?: Promise<{ game: CrazyGamesGame } | null>;
  }
}

/** Whether each round phase is play, as CrazyGames counts it: from Start to the score. */
const GAMEPLAY: Record<RoundPhase, boolean> = {
  idle: false,
  ready: false,
  countdown: true,
  study: true,
  rebuild: true,
  scored: false,
};

interface PhaseSource {
  getState(): { round: { phase: RoundPhase } };
  subscribe(listener: (state: { round: { phase: RoundPhase } }) => void): () => void;
}

/** Ends the SDK's loading and reports each start and stop of play. Returns the unsubscribe. */
export function reportGameplay(game: CrazyGamesGame, rounds: PhaseSource): () => void {
  game.loadingStop();
  let playing = false;
  const follow = (phase: RoundPhase) => {
    if (GAMEPLAY[phase] === playing) return;
    playing = GAMEPLAY[phase];
    if (playing) game.gameplayStart();
    else game.gameplayStop();
  };
  follow(rounds.getState().round.phase);
  return rounds.subscribe((state) => follow(state.round.phase));
}

/**
 * The CrazyGames build's head script, run before the game's own scripts. It starts the SDK once the body exists, which
 * the SDK writes into. It also stands in for the site's /api routes, which do not travel with the build: a request to
 * one fails at once, as it would offline.
 */
export function crazyGamesHeadScript(): string {
  return `(function () {
  var realFetch = window.fetch;
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : input instanceof URL ? input.href : input && input.url;
    if (url && new URL(url, location.href).href.indexOf(location.origin + "/api/") === 0) {
      return Promise.reject(new TypeError("This build has no server"));
    }
    return realFetch.apply(this, arguments);
  };
  var sdk = window.CrazyGames && window.CrazyGames.SDK;
  var parsed = new Promise(function (resolve) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", resolve);
    else resolve();
  });
  window[${JSON.stringify(CRAZYGAMES_READY_GLOBAL)}] = sdk
    ? parsed.then(function () { return sdk.init(); }).then(function () {
        if (sdk.environment !== "crazygames" && sdk.environment !== "local") return null;
        sdk.game.loadingStart();
        return sdk;
      }).catch(function () { return null; })
    : Promise.resolve(null);
})();`;
}
