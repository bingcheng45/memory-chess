import { DEFAULT_LOCALE } from "@/i18n/routing";
import { languageTag, localizedUrl } from "@/lib/seo/alternates";
import { BRAND_ORGANIZATION, ORGANIZATION_ID, SCHEMA_IMAGES } from "@/lib/seo/brand";
import { LEARN_AUTHOR } from "@/lib/seo/learn/schema";
import { RECALL_PATH } from "./recall";

export interface DataPiece {
  readonly path: string;
  readonly publishedAt: string;
  readonly title: string;
  readonly description: string;
}

/** Structured data for a short piece under /data written from the play data, with the owner as its author. */
export function pieceStructuredData({ path, publishedAt, title, description }: DataPiece) {
  const url = localizedUrl(path, DEFAULT_LOCALE);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: title,
        description,
        image: SCHEMA_IMAGES,
        datePublished: publishedAt,
        dateModified: publishedAt,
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
          { name: title, item: url },
        ].map((crumb, index) => ({ "@type": "ListItem", position: index + 1, ...crumb })),
      },
      BRAND_ORGANIZATION,
    ],
  };
}
