import { claimProInterestView, isProInterestEligible, parseProInterestNoted, proRoundsBucket } from "@/lib/proInterest";

describe("the Pro interest gate", () => {
  it.each([
    [0, false],
    [9, false],
    [10, true],
    [250, true],
  ])("shows the row for %p rounds: %p", (rounds, shown) => {
    expect(isProInterestEligible(rounds)).toBe(shown);
  });

  it("never shows the row when the switch is off", () => {
    expect(isProInterestEligible(500, false)).toBe(false);
  });
});

it.each([
  [10, "10-24"],
  [24, "10-24"],
  [25, "25-99"],
  [99, "25-99"],
  [100, "100+"],
])("groups %p rounds as %p", (rounds, bucket) => {
  expect(proRoundsBucket(rounds)).toBe(bucket);
});

it.each([
  ["true", true],
  [null, null],
  ["false", null],
  ["1", null],
])("reads the stored text %p as %p", (text, noted) => {
  expect(parseProInterestNoted(text)).toBe(noted);
});

describe("the once-per-session view claim", () => {
  beforeEach(() => window.sessionStorage.clear());

  it("grants the first claim and refuses the next in the same session", () => {
    expect(claimProInterestView()).toBe(true);
    expect(claimProInterestView()).toBe(false);
  });

  it("grants a new session its own claim", () => {
    claimProInterestView();
    window.sessionStorage.clear();
    expect(claimProInterestView()).toBe(true);
  });
});
