import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { LabReadingPage, LabReadingSection } from "@/components/lab-paper/LabReadingPage";
import { FIRST_ROUNDS, PRACTICE_COPY, SAME_PLAYERS } from "@/lib/data/practice";
import { PRACTICE_PUBLISHED_AT } from "@/lib/data/practicePath";
import { DEFAULT_ROUND_SECONDS, RECALL_PATH } from "@/lib/data/recall";
import { playHref } from "@/lib/game/roundLink";
import { LEARN_AUTHOR } from "@/lib/seo/learn/schema";
import { RecallBars } from "./RecallBars";
import { englishDay } from "./RecallNotes";
import "./practice.css";

const AUTHOR_PATH = new URL(LEARN_AUTHOR.url).pathname;
const EASY_PIECES = 2;
const EASY_ROUND_HREF = playHref(EASY_PIECES, DEFAULT_ROUND_SECONDS, "article_cta");
const SAME_PLAYERS_ID = "practice-same-players";
const roundCount = new Intl.NumberFormat("en");
const [FIRST, NEXT, LATER] = FIRST_ROUNDS;

const OUTCOMES = [
  { outcome: "improved", count: SAME_PLAYERS.improved, label: "improved" },
  { outcome: "worse", count: SAME_PLAYERS.worse, label: "got worse" },
  { outcome: "level", count: SAME_PLAYERS.level, label: "stayed level" },
] as const;

/** The owner's own answer. The AI-drafted text around it never goes in here. */
function OwnerWords({ children }: { readonly children: ReactNode }) {
  return (
    <div className="practice-own" data-owner-words>
      <p className="practice-own-by">{LEARN_AUTHOR.name}</p>
      <p>{children}</p>
    </div>
  );
}

function SamePlayers() {
  return (
    <figure className="recall-chart practice-players" aria-labelledby={SAME_PLAYERS_ID}>
      <figcaption id={SAME_PLAYERS_ID}>41 players, their first five rounds against their next five</figcaption>
      <div className="practice-marks" aria-hidden="true">
        {OUTCOMES.flatMap(({ outcome, count }) =>
          Array.from({ length: count }, (_, index) => <i key={`${outcome}-${index}`} data-outcome={outcome} />),
        )}
      </div>
      <ul className="practice-key">
        {OUTCOMES.map(({ outcome, count, label }) => (
          <li key={outcome} data-key={outcome}>
            {count} {label}
          </li>
        ))}
      </ul>
    </figure>
  );
}

function Byline() {
  return (
    <div className="lab-read-note">
      <p>
        By <Link href={AUTHOR_PATH}>{LEARN_AUTHOR.name}</Link>, <time dateTime={PRACTICE_PUBLISHED_AT}>{englishDay(PRACTICE_PUBLISHED_AT)}</time>
      </p>
      <p data-authorship-note>
        The three parts marked “{LEARN_AUTHOR.name}” are my own answers, with the spelling and grammar tidied. AI drafted the rest from our play
        data, and I approved it.
      </p>
    </div>
  );
}

export function PracticePiece() {
  return (
    <LabReadingPage
      kicker="From the play data"
      title={PRACTICE_COPY.title}
      lede={`If your first round went badly, you are in good company. Between November 21 and December 24, 2026, ${FIRST.players} people played their first round on the default setting: 6 pieces, seen for 10 seconds. They averaged ${FIRST.accuracy}%, and ${FIRST.zeroShare}% of them scored zero.`}
      notice={<Byline />}
    >
      <section className="lab-read-sec practice-rounds">
        <RecallBars
          id="practice-by-round"
          title="Average accuracy, by how many rounds a player has done"
          bars={FIRST_ROUNDS.map(({ label, accuracy, rounds }) => ({
            label,
            width: accuracy,
            value: `${accuracy.toFixed(1)}%`,
            note: `${roundCount.format(rounds)} rounds`,
          }))}
        />
        <div className="lab-prose practice-after-chart">
          <OwnerWords>
            When I was making Memory Chess, there was one version, I recall, where I allowed both clicking and drag and drop. I was testing it with
            the new UI skin, the look was clean, and ten rounds went by very quickly as I tried to improve my score. That’s when it clicked.
          </OwnerWords>
          <p>
            Scores rise quickly after the first round. Rounds 2 to 5 average {NEXT.accuracy}%. From the sixth round on, the average is{" "}
            {LATER.accuracy}%, and only {LATER.zeroShare}% of rounds score zero.
          </p>
          <p>
            There is a catch. People who do badly may give up, so the later rounds could simply belong to players who were stronger from the
            start.
          </p>
        </div>
      </section>
      <LabReadingSection title="The same players, ten rounds in">
        <p>
          A fairer test follows the same people. In that period, 41 players finished at least ten default rounds. Their first five averaged 56.0%
          and their next five 62.7%. Of the 41, 29 improved, 11 got worse and 1 stayed level.
        </p>
        <SamePlayers />
        <OwnerWords>
          Right now, in the first two seconds, I usually look out for the key positions, such as the kings. Every board has kings, so let’s make
          sure we remember them.
        </OwnerWords>
        <p>
          Most of the people who kept going got better. It is a small group, though, and it only shows them getting better at this game. It
          doesn’t show better chess, or a better memory for anything else.
        </p>
      </LabReadingSection>
      <LabReadingSection title="If you just scored zero">
        <OwnerWords>
          If you just got zero, don’t give up. Just make the settings easy, and spend as much time as you need to memorize one piece at a time.
          Focus on the kings first, since we always show the kings.
        </OwnerWords>
        <p className="practice-play">
          <Link className="lab-btn lab-btn-primary" href={EASY_ROUND_HREF}>
            Try an easy round
          </Link>
        </p>
      </LabReadingSection>
      <LabReadingSection title="How these rounds were counted">
        <p>
          These are rounds on the default setting from November 21 to December 24, 2026, without our own test rounds or blindfold rounds. We
          put each visitor’s rounds in order, so “first” means the first one we saw in those days. Someone who had played before, or who switched
          devices, counts as new. A score is the share of pieces put back on the right square, minus 10 points for each extra piece. A skipped
          round counts as zero.
        </p>
        <p>
          The numbers come from PostHog, one of the analytics tools on this site. <Link href={RECALL_PATH}>The data page</Link> uses Google
          Analytics. It also covers other dates and includes blindfold rounds, so its figures differ a little.
        </p>
      </LabReadingSection>
    </LabReadingPage>
  );
}
