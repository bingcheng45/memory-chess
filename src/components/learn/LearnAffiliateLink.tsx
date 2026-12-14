"use client";

import { useEffect, useRef } from "react";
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
  const link = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const target = link.current;
    if (!target || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        trackEvent({ name: "affiliate_block_view", params: { store: "amazon", placement } });
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [placement]);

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
      onAuxClick={report}
    >
      {label} <span aria-hidden="true">↗</span>
    </a>
  );
}
