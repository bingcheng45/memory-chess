/** Line icons for the cards at the top of the dashboard. Each is decorative: the text beside it carries the meaning. */

const lineProps = {
  "aria-hidden": true,
  focusable: false,
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export function PawnIcon() {
  return (
    <svg className="lab-dash-icon" viewBox="0 0 24 24" {...lineProps}>
      <circle cx="12" cy="6.5" r="2.75" />
      <path d="M9.5 10.5h5M10.25 10.5c0 3-1.25 5.5-2.75 7.5h9c-1.5-2-2.75-4.5-2.75-7.5M6 20.5h12" />
    </svg>
  );
}

export function StopwatchIcon() {
  return (
    <svg className="lab-dash-icon" viewBox="0 0 24 24" {...lineProps}>
      <circle cx="12" cy="13.5" r="7" />
      <path d="M12 13.5V10M10 3h4M12 3v3.5M18.5 6.5l-1.25 1.25" />
    </svg>
  );
}

export function ChartIcon() {
  return (
    <svg className="lab-dash-icon" viewBox="0 0 24 24" {...lineProps}>
      <path d="M4 20h16M7 16v-4M12 16V8M17 16v-6" />
    </svg>
  );
}

export function DevicesIcon() {
  return (
    <svg className="lab-dash-icon" viewBox="0 0 24 24" {...lineProps}>
      <rect x="3" y="5" width="13" height="10" rx="1.5" />
      <path d="M6.5 19h6" />
      <rect x="15.5" y="9" width="5.5" height="10" rx="1.25" />
    </svg>
  );
}

export function NoAdsIcon() {
  return (
    <svg className="lab-dash-icon" viewBox="0 0 24 24" {...lineProps}>
      <rect x="3.5" y="6" width="17" height="12" rx="2" />
      <path d="M4.5 4.5l15 15" />
    </svg>
  );
}

const BOARD_SQUARES = Array.from({ length: 16 }, (_, index) => ({ x: index % 4, y: Math.floor(index / 4) }));
/** Squares that hold a hidden piece in the picture: the daily board stays unseen until it is played. */
const HIDDEN_PIECES = new Set([1, 6, 8, 11, 13]);

/** A 4 by 4 corner of a board with a few pieces turned face down, drawn in the board's own square colours. */
export function HiddenBoardArt() {
  return (
    <svg className="lab-dash-daily-art" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      {BOARD_SQUARES.map(({ x, y }, index) => (
        <rect key={index} x={x * 16} y={y * 16} width="16" height="16" fill={(x + y) % 2 === 0 ? "var(--lp-sq-light)" : "var(--lp-sq-dark)"} />
      ))}
      {BOARD_SQUARES.filter((_, index) => HIDDEN_PIECES.has(index)).map(({ x, y }) => (
        <circle key={`${x}-${y}`} cx={x * 16 + 8} cy={y * 16 + 8} r="4.5" fill="var(--lp-wordmark)" />
      ))}
      <rect x="0.5" y="0.5" width="63" height="63" rx="3" fill="none" stroke="var(--lp-line-strong)" />
    </svg>
  );
}

/** A rising line of recall over rounds, the kind of chart Pro's deeper stats would draw. */
export function ProTrendArt() {
  return (
    <svg className="lab-dash-pro-art" viewBox="0 0 120 48" aria-hidden="true" focusable="false">
      {[12, 24, 36].map((y) => (
        <line key={y} x1="0" x2="120" y1={y} y2={y} stroke="var(--lp-line)" strokeWidth="1" />
      ))}
      <path d="M2 40 L18 34 L32 37 L48 26 L62 29 L78 18 L94 20 L118 8 L118 48 L2 48 Z" fill="var(--lp-accent-soft)" />
      <path d="M2 40 L18 34 L32 37 L48 26 L62 29 L78 18 L94 20 L118 8" fill="none" stroke="var(--lp-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="118" cy="8" r="3" fill="var(--lp-accent)" />
    </svg>
  );
}
