"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { HALF_IN_VIEW, useFirstSight } from "@/components/home/useFirstSight";
import { trackEvent } from "@/lib/analytics/events";
import { supportAskRecord } from "./supportAskStore";
import {
  SUPPORT,
  asksOn,
  isSupportAsk,
  localDay,
  type SupportAskPlacement,
  type SupportDismissReason,
  type SupportPlacement,
} from "@/lib/support";

interface SupportLinkProps {
  readonly placement: SupportPlacement;
  readonly children: ReactNode;
  readonly className?: string;
}

/** An outbound link to the support page, reported once per page when seen and on every click. Draws nothing until `SUPPORT.url` is set. */
export function SupportLink(props: SupportLinkProps) {
  return <SupportAnchor key={usePathname()} {...props} />;
}

function SupportAnchor({ placement, children, className }: SupportLinkProps) {
  const seen = useCallback(() => trackEvent({ name: "support_view", params: { placement } }), [placement]);
  const link = useFirstSight<HTMLAnchorElement>(seen, HALF_IN_VIEW);
  if (SUPPORT.url === "") return null;
  const report = () => trackEvent({ name: "support_click", params: { placement } });
  return (
    <a
      ref={link}
      id={`support-${placement}`}
      className={className}
      href={SUPPORT.url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={report}
      // A middle-click fires auxclick, not click. Button 1 is the middle button; a right-click does not follow the link.
      onAuxClick={(event) => {
        if (event.button === 1) report();
      }}
    >
      {children}
    </a>
  );
}

type AskPhase = "pending" | "asking" | "thanks" | "gone";

/**
 * The one-sentence ask for a returning player, set after the community invite on the result and dashboard screens, with a
 * way to turn it off for good. Nothing is drawn until the effect has read this device's record, so the server and the first
 * client render agree. A store that cannot be read or written leaves the ask showing, as before.
 */
export function SupportAsk({ placement, rounds }: { readonly placement: SupportAskPlacement; readonly rounds: number }) {
  const t = useTranslations("common.support");
  const [phase, setPhase] = useState<AskPhase>("pending");
  const decided = useRef(false);
  const eligible = isSupportAsk(rounds);

  useEffect(() => {
    if (!eligible || decided.current) return;
    decided.current = true;
    const stored = supportAskRecord.read();
    const today = localDay(new Date());
    const asks = asksOn(stored, today);
    if (asks) supportAskRecord.set({ ...stored, shownDay: today });
    // The server cannot see this device's record, so the first render draws nothing and this effect decides once.
    setPhase(asks ? "asking" : "gone");
  }, [eligible]);

  const dismiss = (reason: SupportDismissReason) => {
    supportAskRecord.update((stored) => ({ ...stored, dismissed: reason }));
    trackEvent({ name: "support_dismiss", params: { reason, placement } });
    setPhase(reason === "supported" ? "thanks" : "gone");
  };

  if (!eligible || phase === "pending" || phase === "gone") return null;
  if (phase === "thanks") return <> {t("thanks")}</>;
  return (
    <>
      {" "}
      {t("line")} <SupportLink placement={placement}>{t("link")}</SupportLink>{" "}
      <button type="button" className="lab-community-off" onClick={() => dismiss("hide")}>
        {t("hide")}
      </button>{" "}
      <button type="button" className="lab-community-off" onClick={() => dismiss("supported")}>
        {t("done")}
      </button>
    </>
  );
}
