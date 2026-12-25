import type { Locale } from "@/i18n/routing";
import type { GuideLocaleIndexing } from "../translatedGuides";

const actual = jest.requireActual<typeof import("../translatedGuides")>("../translatedGuides");

export const { TRANSLATED_GUIDE_SLUGS, GUIDE_UNITS, SERVED_GUIDES_FILE, approvalNameOf } = actual;

/** Five locales with every guide served, as the site had until 2026-12-25. Use with the served list beside this file. */
export const GUIDE_LOCALE_INDEXING: GuideLocaleIndexing = {
  ru: { indexed: false },
  "pt-BR": { indexed: false },
  fr: { indexed: false },
  de: { indexed: false },
  es: { indexed: false },
};

export const TRANSLATED_GUIDE_LOCALES = Object.keys(GUIDE_LOCALE_INDEXING) as Locale[];

export const isIndexedGuideLocale = (locale: string, config: GuideLocaleIndexing = GUIDE_LOCALE_INDEXING): boolean =>
  actual.isIndexedGuideLocale(locale, config);
