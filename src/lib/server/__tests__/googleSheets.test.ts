jest.mock("server-only", () => ({}));

import { parseServiceAccountKey, SheetsConfigError } from "@/lib/server/googleSheets";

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
