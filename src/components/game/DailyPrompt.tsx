"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { roundsPlayedGroup, trackEvent, type FirstRoundDay } from "@/lib/analytics/events";
import { DAILY_PROMPT_ENABLED, dailyPromptTrigger, markPromptShown, readPromptShownDay } from "@/lib/daily/dailyPrompt";
import { dailySettingOf } from "@/lib/daily/schedule";
import { playHref } from "@/lib/game/roundLink";
import { localDayOf } from "@/lib/lab/record";
import { readDailyOpened, utcDayOf } from "@/lib/lab/daily";
import { usePortal } from "@/lib/portal";

interface DailyPromptProps {
  readonly roundsPlayed: number;
  readonly firstRoundDay: FirstRoundDay;
  readonly boardType: "daily" | "free";
}

const isPlainClick = (event: MouseEvent) => event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

/** Decided once, as the result appears, so the line never comes or goes while the player reads it. */
function decide({ roundsPlayed, firstRoundDay, boardType }: DailyPromptProps) {
  const now = Date.now();
  const boardDay = utcDayOf(now);
  const today = localDayOf(new Date(now));
  const trigger = dailyPromptTrigger({ roundsPlayed, firstRoundDay, today, boardType, dailyOpenedToday: readDailyOpened() === boardDay, shownDay: readPromptShownDay() });
  if (trigger === null) return null;
  const { pieceCount, memorizeTime } = dailySettingOf(boardDay);
  return { trigger, today, href: playHref(pieceCount, memorizeTime, "daily") };
}

/** One line on the result screen that offers today's daily board, at most once a day (experiment E2). */
export default function DailyPrompt(props: DailyPromptProps) {
  const t = useTranslations("dailyPrompt");
  const tEntry = useTranslations("dailyEntry");
  const portal = usePortal();
  const [prompt] = useState(() => (DAILY_PROMPT_ENABLED && !portal ? decide(props) : null));

  useEffect(() => {
    if (!prompt) return;
    markPromptShown(prompt.today);
    trackEvent({ name: "daily_prompt_shown", params: { trigger: prompt.trigger, rounds_played: roundsPlayedGroup(props.roundsPlayed) } });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one showing per result
  }, [prompt]);

  if (!prompt) return null;

  // /game is already open, so a client navigation would keep the result on screen; the daily link needs a fresh load.
  const play = (event: MouseEvent<HTMLAnchorElement>) => {
    trackEvent({ name: "daily_prompt_click", params: { trigger: prompt.trigger } });
    if (!isPlainClick(event)) return;
    event.preventDefault();
    window.location.assign(event.currentTarget.href);
  };

  return (
    <p className="lab-result-daily" data-daily-prompt={prompt.trigger}>
      <span>{t("open")}</span>
      <Link href={prompt.href} className="lab-result-daily-link" onClick={play}>
        {tEntry("play")}
      </Link>
    </p>
  );
}
