"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { HALF_IN_VIEW, useFirstSight } from "@/components/home/useFirstSight";
import { trackEvent } from "@/lib/analytics/events";
import { SUMMARY_KEY } from "@/lib/lab/storage";
import { PRO_INTEREST_ENABLED, PRO_INTEREST_MIN_ROUNDS, claimProInterestView, isProInterestEligible, proRoundsBucket } from "@/lib/proInterest";
import { PRO_WAITLIST_EMAIL_MAX_LENGTH, PRO_WAITLIST_HONEYPOT, parseWaitlistSignup } from "@/lib/proWaitlist";
import { ChartIcon, DevicesIcon, NoAdsIcon, ProTrendArt } from "./cardIcons";
import { proInterestNoted } from "./proInterestStore";

/** `sent` is this visit's thanks; a device that joined on an earlier visit is `noted` through the store instead. */
type Phase = { readonly step: "closed" } | { readonly step: "open"; readonly problem: "invalid" | "failed" | null } | { readonly step: "sending" } | { readonly step: "sent" };

const CLOSED: Phase = { step: "closed" };

const CARD_ID = "lab-dash-pro";

/** The record loads after the first paint, but the summary stored beside it already says whether this card belongs beside the daily card, so the row is laid out once. */
const SHOW_ELIGIBLE_CARD_BEFORE_PAINT = `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(SUMMARY_KEY)}));if(s&&s.rounds>=${PRO_INTEREST_MIN_ROUNDS})document.getElementById(${JSON.stringify(CARD_ID)}).hidden=false}catch(e){}`;

const BENEFITS = [
  { key: "stats", Icon: ChartIcon },
  { key: "sync", Icon: DevicesIcon },
  { key: "adFree", Icon: NoAdsIcon },
] as const;

async function sendSignup(body: { email: string; [PRO_WAITLIST_HONEYPOT]: string }): Promise<boolean> {
  try {
    const response = await fetch("/api/pro-waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return response.ok;
  } catch {
    return false;
  }
}

/** One quiet card for players with enough rounds: Pro is not built, and anyone who wants it can leave an email for one message when it opens. */
export function DashboardProInterest({ rounds, enabled = PRO_INTEREST_ENABLED }: { readonly rounds: number | "loading"; readonly enabled?: boolean }) {
  const t = useTranslations("dashboard.proInterest");
  const noted = proInterestNoted.useValue() === true;
  const [phase, setPhase] = useState<Phase>(CLOSED);
  const field = useRef<HTMLInputElement>(null);
  const bucket = rounds === "loading" ? null : proRoundsBucket(rounds);
  const seen = useCallback(() => {
    if (bucket && claimProInterestView()) trackEvent({ name: "pro_interest_view", params: { rounds_played: bucket } });
  }, [bucket]);
  const ref = useFirstSight<HTMLElement>(seen, HALF_IN_VIEW);
  const formShown = !noted && (phase.step === "open" || phase.step === "sending");
  useEffect(() => {
    if (formShown) field.current?.focus();
  }, [formShown]);
  if (!enabled || (rounds !== "loading" && !isProInterestEligible(rounds, enabled))) return null;

  const onOpen = () => {
    if (!bucket) return;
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
    <>
      <aside
        id={CARD_ID}
        className="lab-dash-pro"
        data-note="pro"
        aria-labelledby="lab-dash-pro-title"
        ref={bucket ? ref : undefined}
        hidden={!bucket}
        suppressHydrationWarning
      >
        <div className="lab-dash-pro-head">
          <h2 id="lab-dash-pro-title">{t("title")}</h2>
          <ProTrendArt />
        </div>
        <ul className="lab-dash-pro-benefits">
          {BENEFITS.map(({ key, Icon }) => (
            <li key={key}>
              <Icon />
              {t(`benefits.${key}`)}
            </li>
          ))}
        </ul>
        <p className="lab-dash-pro-soon">{t("soon")}</p>
        <p className="lab-dash-pro-thanks" role="status">
          {phase.step === "sent" ? t("thanks") : null}
        </p>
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
          <div className="lab-dash-pro-actions">
            <button type="button" className="lab-btn lab-btn-secondary" disabled={noted} onClick={onOpen}>
              {noted ? t("noted") : t("button")}
            </button>
          </div>
        )}
      </aside>
      <script dangerouslySetInnerHTML={{ __html: SHOW_ELIGIBLE_CARD_BEFORE_PAINT }} />
    </>
  );
}
