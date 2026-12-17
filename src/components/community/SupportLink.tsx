"use client";

import { useCallback, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { HALF_IN_VIEW, useFirstSight } from "@/components/home/useFirstSight";
import { trackEvent } from "@/lib/analytics/events";
import { SUPPORT, isSupportAsk, type SupportPlacement } from "@/lib/support";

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

/** The one-sentence ask for a returning player, set after the community invite on the result and dashboard screens. */
export function SupportAsk({ placement, rounds }: { readonly placement: "result" | "dashboard"; readonly rounds: number }) {
  const t = useTranslations("common.support");
  if (!isSupportAsk(rounds)) return null;
  return (
    <>
      {" "}
      {t("line")} <SupportLink placement={placement}>{t("link")}</SupportLink>
    </>
  );
}
