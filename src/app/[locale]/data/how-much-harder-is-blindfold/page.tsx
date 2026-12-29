import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { BlindfoldPiece } from "@/components/data/BlindfoldPiece";
import { DEFAULT_LOCALE } from "@/i18n/routing";
import { BLINDFOLD_PIECE_COPY, blindfoldPieceStructuredData } from "@/lib/data/blindfoldPiece";
import { BLINDFOLD_PIECE_PATH } from "@/lib/data/blindfoldPiecePath";
import { localizedUrl } from "@/lib/seo/alternates";
import { socialMetadata, titleNamingBrandOnce } from "@/lib/seo/brand";

export function generateMetadata(): Metadata {
  const { title, description } = BLINDFOLD_PIECE_COPY;
  return {
    title: titleNamingBrandOnce(title),
    description,
    alternates: { canonical: BLINDFOLD_PIECE_PATH },
    ...socialMetadata({ title, description, url: localizedUrl(BLINDFOLD_PIECE_PATH, DEFAULT_LOCALE) }),
  };
}

export default function BlindfoldPiecePage() {
  setRequestLocale(DEFAULT_LOCALE);

  return (
    <>
      <BlindfoldPiece />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(blindfoldPieceStructuredData()) }} />
    </>
  );
}
