"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { HALF_IN_VIEW, useFirstSight } from "@/components/home/useFirstSight";
import { trackEvent } from "@/lib/analytics/events";
import { PRO_INTEREST_ENABLED, claimProInterestView, isProInterestEligible, proRoundsBucket } from "@/lib/proInterest";
import { PRO_WAITLIST_EMAIL_MAX_LENGTH, PRO_WAITLIST_HONEYPOT, parseWaitlistSignup } from "@/lib/proWaitlist";
import { proInterestNoted } from "./proInterestStore";

/** `sent` is this visit's thanks; a device that joined on an earlier visit is `noted` through the store instead. */
type Phase = { readonly step: "closed" } | { readonly step: "open"; readonly problem: "invalid" | "failed" | null } | { readonly step: "sending" } | { readonly step: "sent" };

const CLOSED: Phase = { step: "closed" };

async function sendSignup(body: { email: string; [PRO_WAITLIST_HONEYPOT]: string }): Promise<boolean> {
  try {
    const response = await fetch("/api/pro-waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return response.ok;
  } catch {
    return false;
  }
}

/** One quiet row for players with enough rounds: Pro is not built, and anyone who wants it can leave an email for one message when it opens. */
export function DashboardProInterest({ rounds, enabled = PRO_INTEREST_ENABLED }: { readonly rounds: number; readonly enabled?: boolean }) {
  const t = useTranslations("dashboard.proInterest");
  const noted = proInterestNoted.useValue() === true;
  const [phase, setPhase] = useState<Phase>(CLOSED);
  const field = useRef<HTMLInputElement>(null);
  const eligible = isProInterestEligible(rounds, enabled);
  const seen = useCallback(() => {
    if (claimProInterestView()) trackEvent({ name: "pro_interest_view", params: { rounds_played: proRoundsBucket(rounds) } });
  }, [rounds]);
  const ref = useFirstSight<HTMLElement>(seen, HALF_IN_VIEW);
  const formShown = !noted && (phase.step === "open" || phase.step === "sending");
  useEffect(() => {
    if (formShown) field.current?.focus();
  }, [formShown]);
  if (!eligible) return null;

  const onOpen = () => {
    const bucket = proRoundsBucket(rounds);
    trackEvent({ name: "pro_interest_click", params: { rounds_played: bucket, surface: "dashboard" } });
    trackEvent({ name: "pro_signup_open", params: { rounds_played: bucket } });
    setPhase({ step: "open", problem: null });
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (phase.step === "sending") return;
    const form = new FormData(event.currentTarget);
    const body = { email: String(form.get("email") ?? ""), [PRO_WAITLIST_HONEYPOT]: String(form.get(PRO_WAITLIST_HONEYPOT) ?? "") };
    if (parseWaitlistSignup(body).kind === "invalid") {
      setPhase({ step: "open", problem: "invalid" });
      return;
    }
    setPhase({ step: "sending" });
    const ok = await sendSignup(body);
    trackEvent({ name: "pro_signup_submit", params: { ok } });
    if (!ok) {
      setPhase({ step: "open", problem: "failed" });
      return;
    }
    proInterestNoted.set(true);
    setPhase({ step: "sent" });
  };

  const problem = phase.step === "open" ? phase.problem : null;

  return (
    <aside className="lab-dash-note-card" data-note="pro" aria-labelledby="lab-dash-pro-title" ref={ref}>
      <div className="lab-dash-note-text">
        <h2 id="lab-dash-pro-title">{t("title")}</h2>
        <p>{t("body")}</p>
        <p role="status">{phase.step === "sent" ? t("thanks") : null}</p>
      </div>
      {formShown ? (
        <form className="lab-dash-pro-form" noValidate onSubmit={onSubmit} aria-labelledby="lab-dash-pro-title">
          <label htmlFor="lab-dash-pro-email">{t("emailLabel")}</label>
          <div className="lab-dash-pro-row">
            <input
              ref={field}
              id="lab-dash-pro-email"
              className="lab-dash-pro-input"
              type="email"
              name="email"
              autoComplete="email"
              inputMode="email"
              maxLength={PRO_WAITLIST_EMAIL_MAX_LENGTH}
              required
              aria-invalid={problem === "invalid"}
              aria-describedby="lab-dash-pro-problem lab-dash-pro-promise"
            />
            <button type="submit" className="lab-btn lab-btn-primary" disabled={phase.step === "sending"}>
              {t("submit")}
            </button>
          </div>
          <p id="lab-dash-pro-problem" className="lab-dash-pro-problem" role="alert">
            {problem ? t(problem) : null}
          </p>
          <p id="lab-dash-pro-promise" className="lab-dash-pro-promise">
            {t("promise")}
          </p>
          <div className="lab-dash-pro-trap" aria-hidden="true">
            <input type="text" name={PRO_WAITLIST_HONEYPOT} tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>
        </form>
      ) : (
        <div className="lab-dash-note-actions">
          <button type="button" className="lab-btn lab-btn-secondary" disabled={noted} onClick={onOpen}>
            {noted ? t("noted") : t("button")}
          </button>
        </div>
      )}
    </aside>
  );
}
