import { AMAZON_TAG, amazonProductLink, amazonSearchLink } from "@/lib/affiliate/amazon";

describe("amazon links", () => {
  it("tags a product link", () => {
    expect(amazonProductLink("B000ABC123")).toBe("https://www.amazon.com/dp/B000ABC123?tag=thememorychess-20");
    expect(AMAZON_TAG).toBe("thememorychess-20");
  });

  it("encodes spaces and an ampersand in a search link", () => {
    expect(amazonSearchLink("chess tactics & endgames")).toBe("https://www.amazon.com/s?k=chess%20tactics%20%26%20endgames&tag=thememorychess-20");
  });
});
