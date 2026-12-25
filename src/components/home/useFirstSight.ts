"use client";

import { useEffect, useRef, useState } from "react";

/** Half an element on screen: the share at which a view of a shop or support link counts. */
export const HALF_IN_VIEW = 0.5;

/**
 * Calls `onSight` once with the element, the first time the element is on screen in a visible tab. A tab opened in the background
 * reports its elements as intersecting, so the observer alone would count a view nobody saw. With `minRatio`, that
 * share of the element must be on screen.
 */
export function useFirstSight<T extends Element>(onSight: (node: T) => void, minRatio = 0): (node: T | null) => void {
  const [node, setNode] = useState<T | null>(null);
  const seen = useRef(false);
  useEffect(() => {
    if (!node || seen.current || typeof IntersectionObserver === "undefined") return;
    let inView = false;
    const stop = () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", check);
    };
    const check = () => {
      if (seen.current || !inView || document.visibilityState !== "visible") return;
      seen.current = true;
      stop();
      onSight(node);
    };
    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries.some(({ isIntersecting, intersectionRatio }) => isIntersecting && (minRatio === 0 || intersectionRatio >= minRatio));
        check();
      },
      { threshold: minRatio },
    );
    observer.observe(node);
    document.addEventListener("visibilitychange", check);
    return stop;
  }, [node, onSight, minRatio]);
  return setNode;
}
