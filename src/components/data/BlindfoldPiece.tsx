import { Link } from "@/i18n/navigation";
import { LabReadingPage, LabReadingSection } from "@/components/lab-paper/LabReadingPage";
import { BLINDFOLD_PIECE_COPY, BOTH_WAYS, MODE_ROWS, type ModeRow } from "@/lib/data/blindfoldPiece";
import { BLINDFOLD_PIECE_PUBLISHED_AT } from "@/lib/data/blindfoldPiecePath";
import { RECALL_PATH } from "@/lib/data/recall";
import { playHref } from "@/lib/game/roundLink";
import { ModeBars } from "./ModeBars";
import { OwnerWords, PieceByline } from "./PieceParts";

const START_PIECES = 3;
const START_SECONDS = 30;
const START_HREF = playHref(START_PIECES, START_SECONDS, "article_cta", true);
const [, THREE, FOUR, SIX] = MODE_ROWS;
const gapOf = ({ board, blindfold }: ModeRow) => Math.round(board.accuracy - blindfold.accuracy);
const { two: TWO_BOTH } = BOTH_WAYS;

export function BlindfoldPiece() {
  return (
    <LabReadingPage
      kicker="From the play data"
      title={BLINDFOLD_PIECE_COPY.title}
      lede="In a normal round you see the pieces on a board. In a blindfold round you only read where they are, in chess notation. Either way, you then rebuild the position on an empty board."
      notice={<PieceByline publishedAt={BLINDFOLD_PIECE_PUBLISHED_AT} />}
    >
      <section className="lab-read-sec">
        <ModeBars id="blindfold-by-pieces" title="Average accuracy with 10 seconds to look" rows={MODE_ROWS} />
        <div className="lab-prose practice-after-chart">
          <OwnerWords>
            I added blindfold rounds because I realized there is another way to train your visualization memory, aside from looking at the board. It
            could be getting familiar with how professionals talk about and narrate the pieces on the board. King at e4 is Ke4, something like that.
            Because of that, you can name the pieces and understand how the game is moving. People who play blindfold chess usually only hear the
            moves, rather than seeing the board, so this is more realistic. That’s why I did it.
          </OwnerWords>
          <p>
            With 2 pieces the two are almost level. Then the gap grows: {gapOf(THREE)} points with 3 pieces, {gapOf(FOUR)} with 4 and {gapOf(SIX)}{" "}
            with 6.
          </p>
          <p>
            With 6 pieces, {SIX.blindfold.zeroRounds} of the {SIX.blindfold.rounds} blindfold rounds scored zero, about three in ten. With the
            board it was about one in ten.
          </p>
          <p>There are two ways to hold the list in your head.</p>
          <OwnerWords>I tried both methods: picturing the board, and remembering the words.</OwnerWords>
        </div>
      </section>
      <LabReadingSection title="The same players, both ways">
        <p>
          These are small numbers. The 4-piece blindfold figure comes from {FOUR.blindfold.players} players, against {FOUR.board.players} who saw
          the board. Nobody has to play blindfold either, so the people who try it may be stronger than average, or just curious.
        </p>
        <p>
          A fairer test looks at people who tried both. With 4 pieces, 8 players did, and all 8 scored lower blindfold. With 2 pieces, 13 did,
          over 35 blindfold rounds and 28 on the board: {TWO_BOTH.lower} scored lower, {TWO_BOTH.higher} scored higher and {TWO_BOTH.same} scored
          the same. The other sizes had fewer than 30 blindfold rounds from people who tried both, so we don’t compare them.
        </p>
        <p>
          Memory may not be the whole gap. In 10 seconds, a list of squares takes longer to read than a board takes to see. And with 6 pieces,
          most people played just one blindfold round, so they had little practice.
        </p>
      </LabReadingSection>
      <LabReadingSection title="Where to start">
        <OwnerWords>Currently I can do about 3 to 4 pieces, because I’m not too familiar with the technical terms yet.</OwnerWords>
        <p>If you want to try it, start with 3 pieces and 30 seconds, and add a piece after two perfect rounds in a row.</p>
        <p className="practice-play">
          <Link className="lab-btn lab-btn-primary" href={START_HREF}>
            Try 3 pieces blindfold
          </Link>
        </p>
      </LabReadingSection>
      <LabReadingSection title="How these rounds were counted">
        <p>
          These are rounds with 10 seconds to look, from November 21 to December 24, 2026, without our own test rounds. We averaged each
          person’s rounds first, so each player counts once, however much they play. Someone who switched devices counts as two players.
          Rounds with 5 pieces are left out, because only 18 of them were blindfold. A score is the share of pieces put back on the right
          square, minus 10 points for each extra piece. A skipped round counts as zero.
        </p>
        <p>
          The numbers come from PostHog, one of the analytics tools on this site. <Link href={RECALL_PATH}>The data page</Link> uses Google
          Analytics, covers other dates and averages every round, blindfold ones included, so its figures differ.
        </p>
      </LabReadingSection>
    </LabReadingPage>
  );
}
