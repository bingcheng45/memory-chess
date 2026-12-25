"use client";

import { useRef, type RefObject } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Copy, Share2 } from "lucide-react";
import { useCopyText } from "@/components/home/useCopyText";
import { useFirstSight } from "@/components/home/useFirstSight";
import { inputDevice, trackEvent } from "@/lib/analytics/events";
import { dailyShareLink } from "@/lib/daily/dailyShare";
import { SHARE_ORDER, shareRow, type DailyRound } from "@/lib/lab/daily";

const FLIGHT_MS = 300;
/** The last square leaves within this long of the first, however many pieces the board had. */
const TAKE_OFF_MS = 500;
const MAX_GAP_MS = 60;

/** The board's squares in the row's order. */
const landingOrder = (board: HTMLElement) => SHARE_ORDER.flatMap((outcome) => [...board.querySelectorAll(`[data-outcome="${outcome}"]`)]);

/** Each square leaves its place on the board for its place in the row, which shows that a shared row keeps the colours and drops the places. */
function flyToRow(board: HTMLElement, row: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const squares = landingOrder(board);
  const gap = Math.min(MAX_GAP_MS, TAKE_OFF_MS / squares.length);
  [...row.children].forEach((cell, index) => {
    const from = squares[index].getBoundingClientRect();
    const to = cell.getBoundingClientRect();
    cell.animate?.([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` }, { transform: "none" }], {
      duration: FLIGHT_MS,
      delay: index * gap,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "backwards",
    });
  });
}

const canOpenShareSheet = () => inputDevice() === "touch" && typeof navigator.share === "function";

interface DailyShareProps {
  readonly round: DailyRound;
  /** The result's 8x8 grid, where the row's squares come from. */
  readonly board: RefObject<HTMLElement | null>;
}

/** The day's result as a row of colours and one button: the share sheet on a phone, the clipboard anywhere else (experiment E7). */
export function DailyShare({ round, board }: DailyShareProps) {
  const t = useTranslations("daily.page");
  const tShare = useTranslations("share.actions");
  const locale = useLocale();
  const row = shareRow(round.squares);
  const text = `${t("shareText", { day: round.dailyDay, row, correct: round.correct, pieceCount: round.config.pieceCount })}\n${dailyShareLink(round.dailyDay, locale)}`;
  const { state: copy, copy: copyText, textRef } = useCopyText(text);
  const rowRef = useRef<HTMLParagraphElement>(null);
  const block = useFirstSight<HTMLDivElement>(() => {
    if (board.current && rowRef.current) flyToRow(board.current, rowRef.current);
  });
  const opensSheet = canOpenShareSheet();

  const track = (method: "native" | "copy_text") => trackEvent({ name: "result_share", params: { method, board_type: "daily" } });

  const copyResult = async () => {
    if (await copyText()) track("copy_text");
  };

  const share = async () => {
    try {
      await navigator.share({ text });
      track("native");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) await copyResult();
    }
  };

  return (
    <div ref={block} className="daily-share daily-share-lead">
      <p className="daily-note">{t("shareLabel")}</p>
      <p ref={rowRef} className="daily-share-cells" aria-hidden="true">
        {SHARE_ORDER.flatMap((outcome) => [...round.squares].filter((square) => square === outcome)).map((outcome, index) => (
          <i key={index} data-outcome={outcome} />
        ))}
      </p>
      <div className="daily-share-actions">
        <button type="button" className="lab-btn lab-btn-secondary" onClick={opensSheet ? share : copyResult}>
          {opensSheet ? <Share2 aria-hidden size={18} /> : <Copy aria-hidden size={18} />}
          {opensSheet ? tShare("share") : t("copy")}
        </button>
        <span className="daily-note" role="status">
          {copy === "idle" ? "" : t(copy === "copied" ? "copied" : "copyFailed")}
        </span>
      </div>
      {copy === "failed" && (
        <pre ref={textRef} className="daily-share-text">
          {text}
        </pre>
      )}
    </div>
  );
}
