"use client";

import { useEffect } from "react";
import { CRAZYGAMES_READY_GLOBAL, reportGameplay } from "@/lib/crazyGames";
import { useGameStore } from "@/lib/store/gameStore";

/**
 * Reports loading and play to CrazyGames when the page is the CrazyGames build. It sits in the portal page beside the
 * game, whose chunk already holds the game store; a layout or PortalProvider importing the store reshuffles every page's chunks.
 */
export default function CrazyGamesReport() {
  useEffect(() => {
    let stopReporting: (() => void) | undefined;
    let unmounted = false;
    window[CRAZYGAMES_READY_GLOBAL]?.then((sdk) => {
      if (sdk && !unmounted) stopReporting = reportGameplay(sdk.game, useGameStore);
    });
    return () => {
      unmounted = true;
      stopReporting?.();
    };
  }, []);
  return null;
}
