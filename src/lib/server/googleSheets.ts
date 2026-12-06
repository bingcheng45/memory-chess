import "server-only";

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

  const { GoogleAuth } = await import("google-auth-library");
  const auth = new GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  const accessToken = await auth.getAccessToken();

  if (!accessToken) {
    throw new Error("Unable to authorize Google Sheets request");
  }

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
