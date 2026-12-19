/** @jest-environment node */

jest.mock("server-only", () => ({}));
jest.mock("@/lib/server/googleAccessToken", () => ({ getGoogleAccessToken: async () => "token" }));

import { ensureSheetTab, forgetKnownSheetTabs, parseServiceAccountKey, SheetsConfigError } from "@/lib/server/googleSheets";

const KEY = {
  type: "service_account",
  client_email: "bot@example.iam.gserviceaccount.com",
  private_key: "-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----\n",
};

describe("parseServiceAccountKey", () => {
  it("parses a well-formed key", () => {
    expect(parseServiceAccountKey(JSON.stringify(KEY))).toEqual(KEY);
  });

  it("parses a pretty-printed key", () => {
    expect(parseServiceAccountKey(JSON.stringify(KEY, null, 2))).toEqual(KEY);
  });

  it("recovers a key whose \\n escapes became real line breaks", () => {
    const mangled = JSON.stringify(KEY).replace(/\\n/g, "\n");
    expect(() => JSON.parse(mangled)).toThrow();
    expect(parseServiceAccountKey(mangled)).toEqual(KEY);
  });

  it("rejects text that is not a JSON object", () => {
    expect(() => parseServiceAccountKey("not json")).toThrow(SheetsConfigError);
    expect(() => parseServiceAccountKey('"a string"')).toThrow(SheetsConfigError);
  });
});

describe("ensureSheetTab", () => {
  const fetchMock = jest.fn();
  const metadata = (...titles: string[]) =>
    new Response(JSON.stringify({ sheets: titles.map((title) => ({ properties: { title } })) }));
  const calls = () => fetchMock.mock.calls.map(([url, init]) => [String(url).replace(/^.*\/spreadsheets\/[^/:?]+/, ""), init?.body ? JSON.parse(init.body) : undefined]);

  beforeEach(() => {
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY = JSON.stringify(KEY);
    process.env.GOOGLE_SHEET_ID = "sheet-id";
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
    forgetKnownSheetTabs();
  });

  it("does nothing more than read the tab list when the tab exists, and only reads it once", async () => {
    fetchMock.mockResolvedValue(metadata("Sheet1", "Pro waitlist"));
    await ensureSheetTab("Pro waitlist", ["Signed up (UTC)", "Email"]);
    await ensureSheetTab("Pro waitlist", ["Signed up (UTC)", "Email"]);

    expect(calls()).toEqual([["?fields=sheets.properties.title", undefined]]);
  });

  it("creates a missing tab and its header row in one batch, so no request can see the tab without the header", async () => {
    fetchMock.mockResolvedValueOnce(metadata("Sheet1")).mockResolvedValue(new Response("{}"));
    await ensureSheetTab("Pro waitlist", ["Signed up (UTC)", "Email"]);

    const [list, batch, ...rest] = calls();
    const requests = (batch[1] as { requests: { addSheet: { properties: { sheetId: number; title: string } }; updateCells: { start: { sheetId: number; rowIndex: number; columnIndex: number }; rows: unknown[]; fields: string } }[] }).requests;
    const sheetId = requests[0].addSheet.properties.sheetId;
    expect([list, batch[0], rest, requests.length]).toEqual([["?fields=sheets.properties.title", undefined], ":batchUpdate", [], 2]);
    expect(requests[0].addSheet.properties).toEqual({ sheetId, title: "Pro waitlist" });
    expect(requests[1].updateCells).toEqual({
      start: { sheetId, rowIndex: 0, columnIndex: 0 },
      rows: [{ values: [{ userEnteredValue: { stringValue: "Signed up (UTC)" } }, { userEnteredValue: { stringValue: "Email" } }] }],
      fields: "userEnteredValue",
    });
  });

  it("treats a lost creation race as success and leaves the header to the winner", async () => {
    fetchMock
      .mockResolvedValueOnce(metadata("Sheet1"))
      .mockResolvedValueOnce(new Response('{"error":{"message":"A sheet with the name \\"Pro waitlist\\" already exists. Please enter another name."}}', { status: 400 }));
    await expect(ensureSheetTab("Pro waitlist", ["Signed up (UTC)", "Email"])).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("fails when the tab cannot be created for another reason, and asks again next time", async () => {
    fetchMock.mockResolvedValueOnce(metadata("Sheet1")).mockResolvedValueOnce(new Response("{}", { status: 403 }));
    await expect(ensureSheetTab("Pro waitlist")).rejects.toThrow("Creating the Pro waitlist tab failed with status 403");

    fetchMock.mockResolvedValue(metadata("Pro waitlist"));
    await expect(ensureSheetTab("Pro waitlist")).resolves.toBeUndefined();
  });

  it("reports a missing sheet configuration as a SheetsConfigError", async () => {
    delete process.env.GOOGLE_SHEET_ID;
    await expect(ensureSheetTab("Pro waitlist")).rejects.toThrow(SheetsConfigError);
  });
});
