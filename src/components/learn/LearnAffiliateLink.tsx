"use client";

import { useCallback } from "react";
import { HALF_IN_VIEW, useFirstSight } from "@/components/home/useFirstSight";
import { trackEvent } from "@/lib/analytics/events";

export type AffiliatePlacement = "block" | "inline";

const CLASS_NAME: Record<AffiliatePlacement, string> = {
  block: "lab-btn lab-btn-secondary",
  inline: "lg-link",
};

export default function LearnAffiliateLink({
  href,
  label,
  placement = "block",
}: {
  readonly href: string;
  readonly label: string;
  readonly placement?: AffiliatePlacement;
}) {
  const seen = useCallback(() => trackEvent({ name: "affiliate_block_view", params: { store: "amazon", placement } }), [placement]);
  const link = useFirstSight<HTMLAnchorElement>(seen, HALF_IN_VIEW);

  // A middle-click or "open in new tab" fires auxclick, not click, and would otherwise go unreported.
  const report = () => trackEvent({ name: "affiliate_click", params: { store: "amazon", placement } });

  return (
    <a
      ref={link}
      href={href}
      target="_blank"
      rel="sponsored nofollow noopener"
      className={CLASS_NAME[placement]}
      onClick={report}
      onAuxClick={(event) => {
        // Button 1 is the middle button. A right-click only opens the context menu and does not follow the link.
        if (event.button === 1) report();
      }}
    >
      {label} <span aria-hidden="true">↗</span>
    </a>
  );
}
