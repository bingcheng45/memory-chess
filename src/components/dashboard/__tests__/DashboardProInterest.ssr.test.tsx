/** @jest-environment node */
import { renderToString } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { JSDOM } from "jsdom";
import { DashboardProInterest } from "@/components/dashboard/DashboardProInterest";
import messages from "../../../../messages/en.json";

const serve = (enabled: boolean) =>
  renderToString(
    <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
      <DashboardProInterest rounds="loading" enabled={enabled} />
    </NextIntlClientProvider>,
  );

function paint(storedRounds: number | null) {
  const dom = new JSDOM(`<!doctype html><body>${serve(true)}</body>`, {
    url: "https://thememorychess.com/dashboard",
    runScripts: "dangerously",
    beforeParse(window) {
      if (storedRounds !== null) window.localStorage.setItem("memory-chess-lab-summary", JSON.stringify({ rounds: storedRounds }));
    },
  });
  return dom.window.document.getElementById("lab-dash-pro");
}

describe("the served Pro card", () => {
  it("stays hidden before first paint for a visitor with no record or under 10 rounds", () => {
    expect(paint(null)?.hidden).toBe(true);
    expect(paint(9)?.hidden).toBe(true);
  });

  it("is shown before first paint for a visitor whose stored summary has 10 rounds, so the top row is laid out once", () => {
    expect(paint(10)?.hidden).toBe(false);
  });

  it("is not served at all when the switch is off", () => {
    expect(serve(false)).toBe("");
  });
});
