import { SHELVES, shelfFor, type Shelf } from "@/lib/affiliate/shelves";
import { LEARN_GUIDES } from "@/lib/seo/learn/guides";

const MAX_ITEMS = 4;
const entries = Object.entries(SHELVES);
const items = entries.flatMap(([, shelf]) => shelf.items);

describe("the shelf registry", () => {
  it("only names real guides", () => {
    const slugs = new Set(LEARN_GUIDES.map((guide) => guide.meta.slug));

    expect(entries.map(([slug]) => slug).filter((slug) => !slugs.has(slug))).toEqual([]);
  });

  it("links only tagged amazon.com pages", () => {
    expect(items.filter((item) => !item.href.startsWith("https://www.amazon.com/") || !item.href.includes("tag=thememorychess-20"))).toEqual([]);
  });

  it("keeps ids unique within a shelf and shelves at four items or fewer", () => {
    for (const [, shelf] of entries) {
      expect(new Set(shelf.items.map((item) => item.id)).size).toBe(shelf.items.length);
      expect(shelf.items.length).toBeLessThanOrEqual(MAX_ITEMS);
    }
  });

  it("never repeats a reason across shelves", () => {
    expect(new Set(items.map((item) => item.why)).size).toBe(items.length);
  });
});

describe("shelfFor", () => {
  const shelf: Shelf = { heading: "Books", items: [{ id: "a", title: "A", by: "B", why: "C.", href: "https://www.amazon.com/dp/X?tag=thememorychess-20" }] };

  beforeEach(() => {
    Object.defineProperty(SHELVES, "chess-memory-training", { value: shelf, configurable: true, enumerable: true });
  });
  afterEach(() => {
    Reflect.deleteProperty(SHELVES, "chess-memory-training");
  });

  it("returns the shelf in English", () => {
    expect(shelfFor("chess-memory-training", "en")).toBe(shelf);
  });

  it("returns nothing in another locale or for an unknown slug", () => {
    expect(shelfFor("chess-memory-training", "de")).toBeUndefined();
    expect(shelfFor("toString", "en")).toBeUndefined();
    expect(shelfFor("no-such-guide", "en")).toBeUndefined();
  });
});
