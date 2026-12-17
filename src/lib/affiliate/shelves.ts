import { DEFAULT_LOCALE } from "@/i18n/routing";

export interface ShelfItem {
  readonly id: string;
  readonly title: string;
  readonly by: string;
  readonly why: string;
  readonly href: string;
}

export interface Shelf {
  readonly heading: string;
  readonly items: readonly [ShelfItem, ...ShelfItem[]];
}

/** Keyed by guide slug. Add entries here, built with amazonProductLink or amazonSearchLink. */
export const SHELVES: Readonly<Record<string, Shelf>> = {};

/** English only: the product names and the reasons are not translated. */
export function shelfFor(slug: string, locale: string): Shelf | undefined {
  if (locale !== DEFAULT_LOCALE) return undefined;
  return Object.hasOwn(SHELVES, slug) ? SHELVES[slug] : undefined;
}
