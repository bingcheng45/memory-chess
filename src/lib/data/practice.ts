import { languageTag, localizedUrl } from "@/lib/seo/alternates";
import { BRAND_ORGANIZATION, ORGANIZATION_ID, SCHEMA_IMAGES } from "@/lib/seo/brand";
import { LEARN_AUTHOR } from "@/lib/seo/learn/schema";
import { DEFAULT_LOCALE } from "@/i18n/routing";
import { PRACTICE_PATH, PRACTICE_PUBLISHED_AT } from "./practicePath";
import { RECALL_PATH } from "./recall";

export interface PracticeRow {
  readonly label: string;
  readonly rounds: number;
  readonly players: number;
  readonly accuracy: number;
  readonly zeroShare: number;
}

/**
 * PostHog, default rounds from November 21 to December 24, 2026, read on December 25. A dated snapshot: the text quotes it.
 * Rounds are numbered by their order for each visitor in those days. Never group by the `rounds_played` property here: the
 * privacy policy says that count is used only to learn how many players come back.
 */
export const FIRST_ROUNDS: readonly [PracticeRow, PracticeRow, PracticeRow] = [
  { label: "First round", rounds: 840, players: 840, accuracy: 44.4, zeroShare: 17.9 },
  { label: "Rounds 2 to 5", rounds: 1016, players: 428, accuracy: 55.7, zeroShare: 8.5 },
  { label: "Round 6 on", rounds: 946, players: 99, accuracy: 66, zeroShare: 3.2 },
];

const [FIRST, , LATER] = FIRST_ROUNDS;

export const PRACTICE_COPY = {
  title: "Does practice help at Memory Chess?",
  description: `${FIRST.players} people averaged ${FIRST.accuracy}% on their first round of Memory Chess. From the sixth round on, the average is ${LATER.accuracy}%. What our play data shows, and what it doesn't.`,
} as const;

/** Players who finished at least ten default rounds in the same days: how their next five compared with their first five. */
export const SAME_PLAYERS = { improved: 29, worse: 11, level: 1 } as const;

export function practiceStructuredData() {
  const url = localizedUrl(PRACTICE_PATH, DEFAULT_LOCALE);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: PRACTICE_COPY.title,
        description: PRACTICE_COPY.description,
        image: SCHEMA_IMAGES,
        datePublished: PRACTICE_PUBLISHED_AT,
        dateModified: PRACTICE_PUBLISHED_AT,
        inLanguage: languageTag(DEFAULT_LOCALE),
        isAccessibleForFree: true,
        author: { "@type": "Person", "@id": LEARN_AUTHOR.id, name: LEARN_AUTHOR.name, url: LEARN_AUTHOR.url },
        publisher: { "@id": ORGANIZATION_ID },
        mainEntityOfPage: url,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Memory Chess", item: localizedUrl("/", DEFAULT_LOCALE) },
          { name: "Position recall data", item: localizedUrl(RECALL_PATH, DEFAULT_LOCALE) },
          { name: PRACTICE_COPY.title, item: url },
        ].map((crumb, index) => ({ "@type": "ListItem", position: index + 1, ...crumb })),
      },
      BRAND_ORGANIZATION,
    ],
  };
}
