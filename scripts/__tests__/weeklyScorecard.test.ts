/** @jest-environment node */

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { fillWindow, lastFullWeek, parseQueries, renderTable } from "../weekly-scorecard-lib.mjs";

const SQL_PATH = join(__dirname, "../../docs/weekly-review/scorecard-queries.sql");

describe("parseQueries", () => {
  it("reads keys, titles, statuses and bodies, ignoring plain comments", () => {
    const text = [
      "-- header note",
      "-- @query a",
      "-- @title Alpha",
      "-- @status live",
      "-- baseline 5",
      "SELECT 1 AS x",
      "",
      "-- @query b",
      "-- @title Beta",
      "-- @status after-E4",
      "SELECT 2 AS y",
    ].join("\n");
    expect(parseQueries(text)).toEqual([
      { key: "a", title: "Alpha", status: "live", sql: "SELECT 1 AS x" },
      { key: "b", title: "Beta", status: "after-E4", sql: "SELECT 2 AS y" },
    ]);
  });

  it("parses the committed query file into the expected scorecard keys", () => {
    const queries = parseQueries(readFileSync(SQL_PATH, "utf8"));
    expect(queries.map((q) => q.key)).toEqual([
      "clean_visitors",
      "first_visit_funnel",
      "first_round_return",
      "daily_board",
      "blindfold",
      "support",
      "affiliate",
      "pro_interest",
      "daily_prompt",
    ]);
    for (const q of queries) {
      expect(q.sql).toMatch(/^SELECT/);
      expect(q.sql).toContain("{{start}}");
      expect(q.sql).toContain("{{end}}");
      expect(q.sql).toContain("'thememorychess.com'");
      expect(q.sql).toContain("'CN'");
      expect(q.sql).toContain("Mobile Safari");
      expect(q.sql).not.toMatch(/;\s*$/);
    }
    expect(queries.filter((q) => q.status !== "live").map((q) => q.key)).toEqual(["pro_interest", "daily_prompt"]);
  });
});

describe("fillWindow", () => {
  it("replaces every placeholder", () => {
    expect(fillWindow("a {{start}} b {{end}} c {{start}}", "2026-12-07", "2026-12-14")).toBe(
      "a 2026-12-07 b 2026-12-14 c 2026-12-07",
    );
  });
});

describe("lastFullWeek", () => {
  it("returns the Monday to Monday window before the current week", () => {
    expect(lastFullWeek(new Date("2026-12-21T09:00:00Z"))).toEqual({ start: "2026-12-14", end: "2026-12-21" });
    expect(lastFullWeek(new Date("2026-12-19T09:00:00Z"))).toEqual({ start: "2026-12-07", end: "2026-12-14" });
  });
});

describe("renderTable", () => {
  it("renders one row per column of each result", () => {
    const md = renderTable([
      { title: "Alpha", status: "live", columns: ["x", "y"], results: [[1, 2]] },
      { title: "Beta", status: "after-E4", columns: ["z"], results: [[0]] },
    ]);
    expect(md).toBe(
      [
        "| Number | Value | Note |",
        "| --- | --- | --- |",
        "| Alpha: x | 1 |  |",
        "| Alpha: y | 2 |  |",
        "| Beta: z | 0 | not live yet |",
      ].join("\n"),
    );
  });
});
