"use client";

import { useEffect, useId, useRef } from "react";
import { AMAZON_DISCLOSURE } from "@/lib/affiliate/amazon";
import type { Shelf } from "@/lib/affiliate/shelves";
import { trackEvent } from "@/lib/analytics/events";

/** Half the list must be on screen before the shelf counts as seen. */
const VISIBLE_RATIO = 0.5;

export default function LearnShelf({ shelf }: { readonly shelf: Shelf }) {
  const list = useRef<HTMLUListElement>(null);
  const headingId = useId();

  useEffect(() => {
    const target = list.current;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= VISIBLE_RATIO)) return;
        trackEvent({ name: "affiliate_block_view", params: { store: "amazon", placement: "shelf" } });
        observer.disconnect();
      },
      { threshold: VISIBLE_RATIO },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  if (shelf.items.length === 0) return null;

  return (
    <section className="lg-shelf" aria-labelledby={headingId}>
      <h2 id={headingId}>{shelf.heading}</h2>
      <ul ref={list}>
        {shelf.items.map((item) => {
          // A middle-click or "open in new tab" fires auxclick, not click, and would otherwise go unreported.
          const report = () => trackEvent({ name: "affiliate_click", params: { store: "amazon", placement: "shelf", item: item.id } });
          return (
            <li key={item.id}>
              <a
                href={item.href}
                target="_blank"
                rel="sponsored nofollow noopener"
                onClick={report}
                onAuxClick={(event) => {
                  if (event.button === 1) report();
                }}
              >
                {item.title}
              </a>
              <p>
                {item.by}. {item.why}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="lg-shelf-note">{AMAZON_DISCLOSURE}</p>
    </section>
  );
}
