import { render } from "@/test-utils/intl";
import { LikeCount, ViewCount } from "@/components/articles/ArticleCounts";
import { GERMAN_MESSAGES } from "@/components/articles/__tests__/chromeCatalogues";

describe("the view and like counts", () => {
  it.each([
    [50, "50 views", "50 likes"],
    [187, "187 views", "187 likes"],
    [2140, "2,140 views", "2,140 likes"],
    [1000000, "1,000,000 views", "1,000,000 likes"],
  ])("write %i as %s and %s", (count, views, likes) => {
    const { container } = render(
      <p>
        <ViewCount count={count} />
        <LikeCount count={count} />
      </p>,
    );

    expect(Array.from(container.querySelectorAll("span"), (span) => span.textContent)).toEqual([views, likes]);
  });

  it.each([
    [50, "50 Aufrufe", "50 Empfehlungen"],
    [2140, "2.140 Aufrufe", "2.140 Empfehlungen"],
  ])("write %i in the plural form and the digit grouping of the page's language", (count, views, likes) => {
    const { container } = render(
      <p>
        <ViewCount count={count} />
        <LikeCount count={count} />
      </p>,
      { locale: "de", messages: GERMAN_MESSAGES },
    );

    expect(Array.from(container.querySelectorAll("span"), (span) => span.textContent)).toEqual([views, likes]);
  });

  it("print nothing for no count or a count of zero, next to a count that does print", () => {
    const { container } = render(
      <p>
        <ViewCount count={undefined} />
        <LikeCount count={0} />
        <ViewCount count={90} />
      </p>,
    );

    expect(container.querySelector("p")?.textContent).toBe("90 views");
  });

  it("hold a view count back until it reaches 50, and show a like from the first one", () => {
    const { container } = render(
      <p>
        <ViewCount count={49} />
        <LikeCount count={1} />
      </p>,
    );

    expect(container.querySelector("p")?.textContent).toBe("1 like");
  });

  it("keep the icon out of the accessibility tree", () => {
    const { container } = render(<ViewCount count={90} />);

    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
