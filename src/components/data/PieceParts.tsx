import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { LEARN_AUTHOR } from "@/lib/seo/learn/schema";
import { englishDay } from "./RecallNotes";
import "./practice.css";

const AUTHOR_PATH = new URL(LEARN_AUTHOR.url).pathname;

/** The owner's own answer. The AI-drafted text around it never goes in here. */
export function OwnerWords({ children }: { readonly children: ReactNode }) {
  return (
    <div className="practice-own" data-owner-words>
      <p className="practice-own-by">{LEARN_AUTHOR.name}</p>
      <p>{children}</p>
    </div>
  );
}

/** Who wrote a piece that holds three of the owner's answers, and when. */
export function PieceByline({ publishedAt }: { readonly publishedAt: string }) {
  return (
    <div className="lab-read-note">
      <p>
        By <Link href={AUTHOR_PATH}>{LEARN_AUTHOR.name}</Link>, <time dateTime={publishedAt}>{englishDay(publishedAt)}</time>
      </p>
      <p data-authorship-note>
        The three parts marked “{LEARN_AUTHOR.name}” are my own answers, with the spelling and grammar tidied. AI drafted the rest from our play
        data, and I approved it.
      </p>
    </div>
  );
}
