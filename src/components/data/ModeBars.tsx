import type { ModeRow } from "@/lib/data/blindfoldPiece";
import "./recall.css";
import "./modeBars.css";

const MODES = [
  { mode: "board", label: "Sees the board" },
  { mode: "blindfold", label: "Blindfold" },
] as const;

/** Two bars per number of pieces on a 0 to 100% scale: solid for seeing the board, outlined for blindfold. */
export function ModeBars({ id, title, rows }: { readonly id: string; readonly title: string; readonly rows: readonly ModeRow[] }) {
  return (
    <figure className="recall-chart" aria-labelledby={id}>
      <figcaption id={id}>{title}</figcaption>
      <p className="mode-key" aria-hidden="true">
        {MODES.map(({ mode, label }) => (
          <span key={mode} data-mode={mode}>
            {label}
          </span>
        ))}
      </p>
      <ul className="mode-rows">
        {rows.map((row) => (
          <li key={row.pieces} className="mode-row">
            <span className="mode-pieces">{row.pieces} pieces</span>
            {MODES.map(({ mode, label }) => (
              <span key={mode} className="mode-bar" data-mode={mode}>
                <span className="sr-only">{label}: </span>
                <span className="mode-track" aria-hidden="true">
                  <i style={{ width: `${row[mode].accuracy}%` }} />
                </span>
                <span className="mode-value">{row[mode].accuracy.toFixed(1)}%</span>
                <small>{row[mode].players} players</small>
              </span>
            ))}
          </li>
        ))}
      </ul>
    </figure>
  );
}
