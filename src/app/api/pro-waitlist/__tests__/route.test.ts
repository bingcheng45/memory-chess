/** @jest-environment node */

import { POST } from "@/app/api/pro-waitlist/route";
import { appendGoogleSheetRow, ensureSheetTab, SheetsConfigError } from "@/lib/server/googleSheets";
import { reportServerError } from "@/lib/server/serverErrors";

jest.mock("@/lib/server/googleSheets", () => ({
  ...jest.requireActual("@/lib/server/googleSheets"),
  appendGoogleSheetRow: jest.fn(),
  ensureSheetTab: jest.fn(),
}));
jest.mock("@/lib/server/serverErrors", () => ({ reportServerError: jest.fn() }));

const mockAppend = jest.mocked(appendGoogleSheetRow);
const mockEnsure = jest.mocked(ensureSheetTab);
const mockReport = jest.mocked(reportServerError);
const ADDRESS = "verify@example.com";

let nextAddress = 0;
const freshAddress = () => `198.51.100.${(nextAddress += 1)}`;

const post = (body: string, { address = freshAddress(), type = "application/json" } = {}) =>
  POST(new Request("http://localhost/api/pro-waitlist", { method: "POST", headers: { "Content-Type": type, "x-forwarded-for": address }, body }));

describe("POST /api/pro-waitlist", () => {
  let consoleError: jest.SpyInstance;

  beforeEach(() => {
    mockAppend.mockReset();
    mockAppend.mockResolvedValue();
    mockEnsure.mockReset();
    mockEnsure.mockResolvedValue();
    mockReport.mockReset();
    consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => jest.restoreAllMocks());

  it("writes the signup time and address to the Pro waitlist tab, as plain text, after making sure the tab exists", async () => {
    const response = await post(JSON.stringify({ email: ` ${ADDRESS} `, website: "" }));

    expect([response.status, await response.json()]).toEqual([200, { success: true }]);
    expect(mockEnsure).toHaveBeenCalledWith("Pro waitlist", ["Signed up (UTC)", "Email"]);
    expect(mockAppend).toHaveBeenCalledWith({
      range: "'Pro waitlist'!A:B",
      row: [expect.stringMatching(/^\d{4}-\d{2}-\d{2}T/), ADDRESS],
      valueInputOption: "RAW",
    });
  });

  it("answers a filled honeypot as if saved and writes nothing", async () => {
    const response = await post(JSON.stringify({ email: ADDRESS, website: "https://spam.example" }));

    expect([response.status, await response.json()]).toEqual([200, { success: true }]);
    expect(mockAppend).not.toHaveBeenCalled();
  });

  it("refuses an address that is not one, and writes nothing", async () => {
    const response = await post(JSON.stringify({ email: "not-an-address" }));

    expect([response.status, await response.json()]).toEqual([400, { error: "invalid" }]);
    expect(mockAppend).not.toHaveBeenCalled();
  });

  it("refuses broken JSON, a non-JSON body and a body over 1 KB", async () => {
    const statuses = [
      (await post("{")).status,
      (await post(`email=${ADDRESS}`, { type: "application/x-www-form-urlencoded" })).status,
      (await post(JSON.stringify({ email: ADDRESS, website: "x".repeat(2000) }))).status,
    ];

    expect(statuses).toEqual([400, 415, 413]);
    expect(mockAppend).not.toHaveBeenCalled();
  });

  it("takes three signups in ten minutes from one address and refuses the fourth with a Retry-After", async () => {
    const address = freshAddress();
    const statuses = [];
    for (let sent = 0; sent < 3; sent += 1) statuses.push((await post(JSON.stringify({ email: ADDRESS }), { address })).status);
    const refused = await post(JSON.stringify({ email: ADDRESS }), { address });

    expect(statuses).toEqual([200, 200, 200]);
    expect([refused.status, Number(refused.headers.get("Retry-After")) > 0, await refused.json()]).toEqual([429, true, { error: "busy" }]);
    expect(mockAppend).toHaveBeenCalledTimes(3);
  });

  it("says the list is unavailable when the sheet is not set up, and never logs the address", async () => {
    mockEnsure.mockRejectedValue(new SheetsConfigError("Google Sheet ID is missing"));
    const response = await post(JSON.stringify({ email: ADDRESS }));

    expect([response.status, await response.json()]).toEqual([503, { error: "unavailable" }]);
    expect(mockReport).toHaveBeenCalledWith("POST /api/pro-waitlist", "unavailable", "Google Sheet ID is missing");
    expect(JSON.stringify([consoleError.mock.calls, mockReport.mock.calls])).not.toContain(ADDRESS);
  });

  it("says it was not saved when the sheet refuses the row", async () => {
    mockAppend.mockRejectedValue(new Error("Google Sheets append failed with status 500"));
    const response = await post(JSON.stringify({ email: ADDRESS }));

    expect([response.status, await response.json()]).toEqual([502, { error: "notSaved" }]);
    expect(mockReport).toHaveBeenCalledWith("POST /api/pro-waitlist", "failed", "Google Sheets append failed with status 500");
  });

  it("takes nothing once the Pro switch is off", async () => {
    jest.resetModules();
    jest.doMock("@/lib/proInterest", () => ({ PRO_INTEREST_ENABLED: false }));
    const { POST: closedPost } = await import("@/app/api/pro-waitlist/route");
    const { appendGoogleSheetRow: append } = await import("@/lib/server/googleSheets");
    const response = await closedPost(
      new Request("http://localhost/api/pro-waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: ADDRESS }) }),
    );

    expect([response.status, await response.json()]).toEqual([404, { error: "closed" }]);
    expect(append).not.toHaveBeenCalled();
  });
});
