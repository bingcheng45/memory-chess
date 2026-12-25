import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { PracticePiece } from "@/components/data/PracticePiece";
import { DEFAULT_LOCALE } from "@/i18n/routing";
import { PRACTICE_COPY, practiceStructuredData } from "@/lib/data/practice";
import { PRACTICE_PATH } from "@/lib/data/practicePath";
import { localizedUrl } from "@/lib/seo/alternates";
import { socialMetadata, titleNamingBrandOnce } from "@/lib/seo/brand";

export function generateMetadata(): Metadata {
  const { title, description } = PRACTICE_COPY;
  return {
    title: titleNamingBrandOnce(title),
    description,
    alternates: { canonical: PRACTICE_PATH },
    ...socialMetadata({ title, description, url: localizedUrl(PRACTICE_PATH, DEFAULT_LOCALE) }),
  };
}

export default function PracticePage() {
  setRequestLocale(DEFAULT_LOCALE);

  return (
    <>
      <PracticePiece />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(practiceStructuredData()) }} />
    </>
  );
}
