import { DAILY_SHARE_FROM, dailyShareLink, sharedDailyDay, showsDailyShare } from "@/lib/daily/dailyShare";

describe("the daily share's start", () => {
  it("starts with its first board, once the daily prompt's test has ended", () => {
    expect(DAILY_SHARE_FROM).toBe("2027-01-23");
    expect(["2026-12-25", "2027-01-22", "2027-01-23", "2027-02-01"].map(showsDailyShare)).toEqual([false, false, true, true]);
  });
});

describe("the link a shared daily result carries", () => {
  it("opens the daily board in the sharer's language and names nothing but the board's date", () => {
    expect(dailyShareLink("2027-01-23", "en")).toBe("https://thememorychess.com/daily?shared=2027-01-23");
    expect(dailyShareLink("2027-01-23", "de")).toBe("https://thememorychess.com/de/daily?shared=2027-01-23");
  });

  it("is read back only when it holds a real date", () => {
    expect(["?shared=2027-01-23", "?shared=2027-02-30", "?shared=1", "?played=1", ""].map(sharedDailyDay)).toEqual(["2027-01-23", null, null, null, null]);
  });
});
