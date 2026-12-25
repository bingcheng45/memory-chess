import type { Locale } from "@/i18n/routing";

/**
 * The locales that have translated articles. English is the original and is
 * not here: `servesArticlesIn` in `articleLocales.ts` serves it by itself and
 * is what routing, static params, the nav's EN marker and the language
 * switcher read.
 *
 * This file holds data only. `scripts/articles-i18n/repo.mjs` imports it with
 * Node's type stripping, which cannot follow the `@/` alias at runtime.
 *
 * A locale goes in only when every article and every string of the section has
 * a reviewed translation made from the current English text. The build fails
 * on an article that is missing, stale or unreviewed. Jest runs
 * `scripts/articles-i18n.mjs verify`, which checks the section's strings too.
 *
 * Empty since 2026-12-25: every translated article answers a 308 to its
 * English URL (docs/adsense-resubmission.md, "Decided and not to be redone").
 * The files under `translations/` stay, so a locale can come back.
 */
export const TRANSLATED_ARTICLE_LOCALES: readonly Locale[] = [];

/**
 * Articles published in English before their translations exist. A translated
 * locale leaves them out of its list, tile and next link, and
 * `/<locale>/articles/<slug>` redirects to the English URL. The articles-i18n
 * tool neither exports nor requires them. A slug leaves this list in the PR
 * that adds its reviewed translations in every locale above.
 */
export const ENGLISH_ONLY_ARTICLE_SLUGS: readonly string[] = [];
