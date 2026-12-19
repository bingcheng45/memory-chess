import "server-only";

import { getGoogleAccessToken } from "@/lib/server/googleAccessToken";

const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";

type SheetCell = string | number | boolean;

/** The sheet cannot be written because the server is not set up for it, as opposed to a write that was tried and failed. */
export class SheetsConfigError extends Error {
  name = "SheetsConfigError";
}

/**
 * Parses the service account JSON. Some env tools (dotenv-style parsers reading `vercel env pull`
 * output, for one) turn the `\n` escapes in `private_key` into real line breaks, which JSON
 * rejects inside a string, so a failed parse is retried with those line breaks escaped again.
 */
export function parseServiceAccountKey(raw: string): object {
  for (const candidate of [raw, raw.replace(/\r?\n/g, "\\n")]) {
    try {
      const parsed: unknown = JSON.parse(candidate);
      if (parsed && typeof parsed === "object") return parsed;
    } catch {
      // try the next candidate
    }
  }
  throw new SheetsConfigError("Invalid Google service account key format");
}

interface AppendGoogleSheetRowOptions {
  range: string;
  row: readonly SheetCell[];
  valueInputOption: "RAW" | "USER_ENTERED";
}

/** Calls the Sheets API for the configured spreadsheet with the service account's token. */
export async function sheetsRequest(path: string, init: RequestInit = {}): Promise<Response> {
  const serviceAccountKey = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;

  if (!serviceAccountKey) {
    throw new SheetsConfigError("Google service account key is missing");
  }

  if (!spreadsheetId) {
    throw new SheetsConfigError("Google Sheet ID is missing");
  }

  const credentials = parseServiceAccountKey(serviceAccountKey);

  const accessToken = await getGoogleAccessToken(credentials, SHEETS_SCOPE);

  return fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}${path}`,
    {
      ...init,
      headers: {
        ...init.headers,
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    },
  );
}

export async function appendGoogleSheetRow({
  range,
  row,
  valueInputOption,
}: AppendGoogleSheetRowOptions): Promise<void> {
  const query = new URLSearchParams({ valueInputOption, insertDataOption: "INSERT_ROWS" });
  const response = await sheetsRequest(
    `/values/${encodeURIComponent(range)}:append?${query}`,
    { method: "POST", body: JSON.stringify({ values: [[...row]] }) },
  );

  if (!response.ok) {
    throw new Error(
      `Google Sheets append failed with status ${response.status}`,
    );
  }
}

const confirmedTabs = new Set<string>();

/** Lets a test start from a cold server instance. */
export function forgetKnownSheetTabs(): void {
  confirmedTabs.clear();
}

/**
 * Makes sure the spreadsheet has a tab with this title, creating it (with `header` as its first row)
 * when it is missing. The tab and its header are made by one batchUpdate, which Sheets applies as a
 * unit, so no request can see the tab without its header. Safe to repeat and to race: a creation that
 * loses to another request counts as success. A tab seen once is remembered for the life of the server instance.
 */
export async function ensureSheetTab(title: string, header?: readonly SheetCell[]): Promise<void> {
  if (confirmedTabs.has(title)) return;

  const listing = await sheetsRequest("?fields=sheets.properties.title");
  if (!listing.ok) throw new Error(`Sheets metadata read failed with status ${listing.status}`);
  const body = (await listing.json()) as { sheets?: { properties?: { title?: string } }[] };

  if (!body.sheets?.some((sheet) => sheet.properties?.title === title)) {
    const created = await sheetsRequest(":batchUpdate", { method: "POST", body: JSON.stringify({ requests: createTabRequests(title, header) }) });
    if (!created.ok && !(created.status === 400 && /name .* already exists/i.test(await created.text()))) {
      throw new Error(`Creating the ${title} tab failed with status ${created.status}`);
    }
  }
  confirmedTabs.add(title);
}

/** addSheet, plus the header written by an updateCells that names the new tab by an id chosen here. */
function createTabRequests(title: string, header?: readonly SheetCell[]): object[] {
  if (!header) return [{ addSheet: { properties: { title } } }];
  const sheetId = 1 + Math.floor(Math.random() * 2_000_000_000);
  return [
    { addSheet: { properties: { sheetId, title } } },
    {
      updateCells: {
        start: { sheetId, rowIndex: 0, columnIndex: 0 },
        rows: [{ values: header.map((cell) => ({ userEnteredValue: typeof cell === "number" ? { numberValue: cell } : typeof cell === "boolean" ? { boolValue: cell } : { stringValue: cell } })) }],
        fields: "userEnteredValue",
      },
    },
  ];
}
