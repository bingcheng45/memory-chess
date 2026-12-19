import { dailyPromptTrigger, type DailyPromptFacts } from "@/lib/daily/dailyPrompt";

const FIRST_DAY = "2026-12-19";
const LATER_DAY = "2026-12-21";

const facts = (overrides: Partial<DailyPromptFacts>): DailyPromptFacts => ({
  roundsPlayed: 3,
  firstRoundDay: FIRST_DAY,
  today: FIRST_DAY,
  boardType: "free",
  dailyOpenedToday: false,
  shownDay: null,
  ...overrides,
});

describe("dailyPromptTrigger on the first day", () => {
  it.each([1, 2])("stays hidden after round %i", (roundsPlayed) => {
    expect(dailyPromptTrigger(facts({ roundsPlayed }))).toBeNull();
  });

  it("shows after round 3", () => {
    expect(dailyPromptTrigger(facts({ roundsPlayed: 3 }))).toBe("round3");
  });

  it.each([4, 10])("stays hidden after round %i, which is past the first-visit moment", (roundsPlayed) => {
    expect(dailyPromptTrigger(facts({ roundsPlayed }))).toBeNull();
  });
});

describe("dailyPromptTrigger on a later day", () => {
  it.each([4, 40])("shows after any round, here round %i", (roundsPlayed) => {
    expect(dailyPromptTrigger(facts({ roundsPlayed, today: LATER_DAY }))).toBe("later_day");
  });

  it("shows for a record saved before the first round's day was kept", () => {
    expect(dailyPromptTrigger(facts({ roundsPlayed: 12, firstRoundDay: "unknown", today: LATER_DAY }))).toBe("later_day");
  });

  it("stays hidden before any round is counted", () => {
    expect(dailyPromptTrigger(facts({ roundsPlayed: 0, firstRoundDay: null, today: LATER_DAY }))).toBeNull();
  });
});

describe("dailyPromptTrigger caps", () => {
  it("shows at most once a day", () => {
    expect(dailyPromptTrigger(facts({ shownDay: FIRST_DAY }))).toBeNull();
    expect(dailyPromptTrigger(facts({ roundsPlayed: 9, today: LATER_DAY, shownDay: LATER_DAY }))).toBeNull();
  });

  it("shows again on the next day after showing the day before", () => {
    expect(dailyPromptTrigger(facts({ roundsPlayed: 9, today: LATER_DAY, shownDay: FIRST_DAY }))).toBe("later_day");
  });

  it("stays hidden once today's daily board was opened", () => {
    expect(dailyPromptTrigger(facts({ dailyOpenedToday: true }))).toBeNull();
    expect(dailyPromptTrigger(facts({ roundsPlayed: 9, today: LATER_DAY, dailyOpenedToday: true }))).toBeNull();
  });

  it("stays hidden after a daily board round", () => {
    expect(dailyPromptTrigger(facts({ boardType: "daily" }))).toBeNull();
  });
});
