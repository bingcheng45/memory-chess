"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";

const PortalContext = createContext(false);

/** True inside the game portals' build (/portal), which links nowhere and asks nothing of any third party. */
export const usePortal = (): boolean => useContext(PortalContext);

/**
 * A link that leaves the game: anything that is not the game's own address. A game link is handled by the game itself.
 * A blob link made by this page is a file being saved, such as the record download, and goes nowhere.
 */
export function leavesGame(href: string, origin: string): boolean {
  const url = new URL(href, origin);
  if (url.protocol === "blob:") return url.origin !== origin;
  return url.origin !== origin || !(url.pathname === "/game" || url.pathname.startsWith("/game/"));
}

/**
 * Stops any link that would take a player out of the game, whether it
 * leaves our site or only opens another page of it. A portal frames the game: the rest of the site must not load inside it.
 */
export function PortalProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const stopLeaving = (event: MouseEvent) => {
      const anchor = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (anchor && leavesGame(anchor.href, window.location.origin)) event.preventDefault();
    };
    document.addEventListener("click", stopLeaving, true);
    return () => document.removeEventListener("click", stopLeaving, true);
  }, []);

  return <PortalContext.Provider value>{children}</PortalContext.Provider>;
}
