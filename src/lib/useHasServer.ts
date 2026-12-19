import { useSyncExternalStore } from "react";
import { CRAZYGAMES_READY_GLOBAL } from "./crazyGames";

const subscribeNothing = () => () => {};

/**
 * False in the CrazyGames build, which carries the game without the site's server, so it offers no leaderboard,
 * play counter or feedback form. True everywhere else, the server render included.
 */
export const useHasServer = (): boolean => useSyncExternalStore(subscribeNothing, () => !(CRAZYGAMES_READY_GLOBAL in window), () => true);
