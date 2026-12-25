import { languageTag, localizedUrl } from "@/lib/seo/alternates";
import { BRAND_ORGANIZATION, ORGANIZATION_ID, SCHEMA_IMAGES } from "@/lib/seo/brand";
import { LEARN_AUTHOR } from "@/lib/seo/learn/schema";
import { DEFAULT_LOCALE } from "@/i18n/routing";
import { PRACTICE_PATH, PRACTICE_PUBLISHED_AT } from "./practicePath";
import { RECALL_PATH } from "./recall";

export const PRACTICE_COPY = {
  title: "Does practice help at Memory Chess?",
  description:
    "673 people averaged 42% on their first round of Memory Chess. From the sixth round on, the average is 63.5%. What our play data shows, and what it doesn't.",
} as const;

export interface PracticeRow {
  readonly label: string;
  readonly rounds: number;
  readonly players: number;
  readonly accuracy: number;
  readonly zeroShare: number;
}

/** PostHog, default rounds from November 21 to December 24, 2026, read on December 25. A dated snapshot: the text quotes it. */
export const FIRST_ROUNDS: readonly [PracticeRow, PracticeRow, PracticeRow] = [
  { label: "First round", rounds: 673, players: 673, accuracy: 42, zeroShare: 19.3 },
  { label: "Rounds 2 to 5", rounds: 616, players: 350, accuracy: 54.9, zeroShare: 9.4 },
  { label: "Round 6 on", rounds: 1282, players: 225, accuracy: 63.5, zeroShare: 4.4 },
];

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
