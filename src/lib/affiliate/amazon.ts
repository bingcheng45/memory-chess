/** Amazon Associates requires this sentence beside every tagged link. */
export const AMAZON_DISCLOSURE = "As an Amazon Associate, Memory Chess earns from qualifying purchases.";

/**
 * The tagged Amazon link for the wooden Memory Chess set, copied from SiteStripe. The tag lives inside the short
 * link. An empty value draws no buy block, so the site never carries an untagged Amazon link.
 */
export const AFFILIATE = { amazonProductUrl: "https://link.amazon/B02uoulyl" };

export const AMAZON_TAG = "thememorychess-20";

export const amazonProductLink = (asin: string): string => `https://www.amazon.com/dp/${asin}?tag=${AMAZON_TAG}`;

export const amazonSearchLink = (query: string): string => `https://www.amazon.com/s?k=${encodeURIComponent(query)}&tag=${AMAZON_TAG}`;
