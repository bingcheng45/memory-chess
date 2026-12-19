"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useDailyState } from "@/hooks/useDailyState";
import { DAILY_OPENED_KEY, dailyBoardOf } from "@/lib/lab/daily";
import type { RoundRecord } from "@/lib/lab/record";
import { HiddenBoardArt, PawnIcon, StopwatchIcon } from "./cardIcons";
import { useFigureText } from "./figureText";

const CARD_ID = "lab-dash-daily";

const HIDE_OPENED_CARD_BEFORE_PAINT = `try{if(localStorage.getItem(${JSON.stringify(DAILY_OPENED_KEY)})===new Date().toISOString().slice(0,10))document.getElementById(${JSON.stringify(CARD_ID)}).hidden=true}catch(e){}`;

export function DashboardDailyCard({ records }: { records: readonly RoundRecord[] | "loading" }) {
  const t = useTranslations("dailyEntry");
  const figure = useFigureText();
  const daily = useDailyState();
  if (daily?.status === "used") return null;
  if (daily && records !== "loading" && dailyBoardOf(records, daily.day, null).status !== "open") return null;

  return (
    <>
      <section id={CARD_ID} className="lab-dash-daily" aria-labelledby={`${CARD_ID}-title`} hidden={daily ? false : undefined} suppressHydrationWarning>
        <HiddenBoardArt />
        <div className="lab-dash-daily-text">
          <h2 id={`${CARD_ID}-title`}>{t("cardTitle")}</h2>
          <p className="lab-dash-daily-setting">
            {daily && (
              <>
                <span className="sr-only">{t("cardSetting", { pieceCount: daily.setting.pieceCount, seconds: daily.setting.memorizeTime })}</span>
                <span className="lab-dash-daily-fig" aria-hidden="true">
                  <PawnIcon />
                  <span>{figure.rich({ value: daily.setting.pieceCount, unit: "pieces", digits: 0 })}</span>
                </span>
                <span className="lab-dash-daily-fig" aria-hidden="true">
                  <StopwatchIcon />
                  <span>{figure.rich({ value: daily.setting.memorizeTime, unit: "seconds", digits: 0 })}</span>
                </span>
              </>
            )}
          </p>
          <p className="lab-dash-daily-rule">{t("cardRule")}</p>
        </div>
        <Link className="lab-btn lab-btn-primary" href="/daily">
          {t("play")}
        </Link>
      </section>
      <script dangerouslySetInnerHTML={{ __html: HIDE_OPENED_CARD_BEFORE_PAINT }} />
    </>
  );
}
