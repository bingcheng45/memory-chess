import "./recall.css";

export interface RecallBar {
  readonly label: string;
  /** Percent of the track the bar fills. */
  readonly width: number;
  readonly value: string;
  readonly note: string;
}

/** A titled bar chart on a 0 to 100% scale, each bar printing its value and how many rounds are behind it. */
export function RecallBars({ id, title, bars }: { readonly id: string; readonly title: string; readonly bars: readonly RecallBar[] }) {
  return (
    <figure className="recall-chart" aria-labelledby={id}>
      <figcaption id={id}>{title}</figcaption>
      <ul>
        {bars.map(({ label, width, value, note }) => (
          <li key={label} className="recall-bar">
            <span className="recall-bar-label">{label}</span>
            <span className="recall-bar-track" aria-hidden="true">
              <i style={{ width: `${width}%` }} />
            </span>
            <span className="recall-bar-value">
              {value}
              <small>{note}</small>
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
