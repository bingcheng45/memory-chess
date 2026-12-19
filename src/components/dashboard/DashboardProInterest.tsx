"use client";

import { useCallback } from "react";
import { useTranslations } from "next-intl";
import { HALF_IN_VIEW, useFirstSight } from "@/components/home/useFirstSight";
import { trackEvent } from "@/lib/analytics/events";
import { PRO_INTEREST_ENABLED, claimProInterestView, isProInterestEligible, proRoundsBucket } from "@/lib/proInterest";
import { proInterestNoted } from "./proInterestStore";

/**
 * A fake door: one quiet row for players with enough rounds, saying Pro is not built and counting who would want it.
 * It sells nothing and collects nothing; the click is the whole signal.
 */
export function DashboardProInterest({ rounds, enabled = PRO_INTEREST_ENABLED }: { readonly rounds: number; readonly enabled?: boolean }) {
  const t = useTranslations("dashboard.proInterest");
  const noted = proInterestNoted.useValue() === true;
  const eligible = isProInterestEligible(rounds, enabled);
  const seen = useCallback(() => {
    if (claimProInterestView()) trackEvent({ name: "pro_interest_view", params: { rounds_played: proRoundsBucket(rounds) } });
  }, [rounds]);
  const ref = useFirstSight<HTMLElement>(seen, HALF_IN_VIEW);
  if (!eligible) return null;

  const onClick = () => {
    if (noted) return;
    trackEvent({ name: "pro_interest_click", params: { rounds_played: proRoundsBucket(rounds), surface: "dashboard" } });
    proInterestNoted.set(true);
  };

  return (
    <aside className="lab-dash-note-card" data-note="pro" aria-labelledby="lab-dash-pro-title" ref={ref}>
      <div className="lab-dash-note-text">
        <h2 id="lab-dash-pro-title">{t("title")}</h2>
        <p>{t("body")}</p>
        <p role="status">{noted ? t("thanks") : null}</p>
      </div>
      <div className="lab-dash-note-actions">
        <button type="button" className="lab-btn lab-btn-secondary" disabled={noted} onClick={onClick}>
          {noted ? t("noted") : t("button")}
        </button>
      </div>
    </aside>
  );
}
