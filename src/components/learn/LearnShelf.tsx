"use client";

import { useId } from "react";
import { HALF_IN_VIEW, useFirstSight } from "@/components/home/useFirstSight";
import { AMAZON_DISCLOSURE } from "@/lib/affiliate/amazon";
import type { Shelf } from "@/lib/affiliate/shelves";
import { trackEvent } from "@/lib/analytics/events";

const reportShelfSeen = () => trackEvent({ name: "affiliate_block_view", params: { store: "amazon", placement: "shelf" } });

export default function LearnShelf({ shelf }: { readonly shelf: Shelf }) {
  const list = useFirstSight<HTMLUListElement>(reportShelfSeen, HALF_IN_VIEW);
  const headingId = useId();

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
      <p data-affiliate-disclosure className="lg-shelf-note">{AMAZON_DISCLOSURE}</p>
    </section>
  );
}
