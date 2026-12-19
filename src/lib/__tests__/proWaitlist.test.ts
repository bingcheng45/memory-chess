import { parseWaitlistSignup } from "@/lib/proWaitlist";

describe("a Pro waitlist signup", () => {
  it("keeps a plain address, trimmed", () => {
    expect(parseWaitlistSignup({ email: "  player@example.com " })).toEqual({ kind: "signup", email: "player@example.com" });
  });

  it("accepts an empty honeypot", () => {
    expect(parseWaitlistSignup({ email: "player@example.com", website: "" })).toEqual({ kind: "signup", email: "player@example.com" });
  });

  it("takes a filled honeypot as a bot, whatever the address", () => {
    expect(parseWaitlistSignup({ email: "player@example.com", website: "https://spam.example" })).toEqual({ kind: "bot" });
  });

  it.each([
    ["no at sign", { email: "player.example.com" }],
    ["no domain", { email: "player@" }],
    ["an empty address", { email: "" }],
    ["only spaces", { email: "   " }],
    ["a number", { email: 42 }],
    ["no email field", {}],
    ["not an object", "player@example.com"],
    ["null", null],
    ["an address over 254 characters", { email: `${"a".repeat(64)}@${"b".repeat(186)}.com` }],
    ["a honeypot that is not text", { email: "player@example.com", website: 1 }],
  ])("refuses %s", (_label, body) => {
    expect(parseWaitlistSignup(body)).toEqual({ kind: "invalid" });
  });

  it("accepts an address of exactly 254 characters", () => {
    const email = `${"a".repeat(64)}@${"b".repeat(185)}.com`;
    expect(email).toHaveLength(254);
    expect(parseWaitlistSignup({ email })).toEqual({ kind: "signup", email });
  });
});
