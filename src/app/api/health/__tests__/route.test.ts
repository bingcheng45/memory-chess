/** @jest-environment node */

const mockSupabaseRead = jest.fn();
const mockServiceRoleClient = {
  from: () => ({ select: () => mockSupabaseRead() }),
};
const supabaseState: { serviceRoleWriter: typeof mockServiceRoleClient | null } = {
  serviceRoleWriter: mockServiceRoleClient,
};

jest.mock("server-only", () => ({}));
jest.mock("@/lib/supabase", () => ({
  get serviceRoleWriter() {
    return supabaseState.serviceRoleWriter;
  },
  leaderboardWriter: () => supabaseState.serviceRoleWriter,
}));
jest.mock("@/lib/server/googleAccessToken", () => ({
  getGoogleAccessToken: async () => "token",
}));

import { POST } from "@/app/api/health/route";
import { forgetKnownSheetTabs } from "@/lib/server/googleSheets";

const TOKEN = "health-token-for-tests";
const GOOD_KEY = JSON.stringify({
  type: "service_account",
  client_email: "bot@example.iam.gserviceaccount.com",
  private_key: "-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----\n",
});

const fetchMock = jest.fn();

function healthRequest({ token = TOKEN, write = false } = {}) {
  return new Request(`http://localhost/api/health${write ? "?write=1" : ""}`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

function sheetsAnswers(status = 200) {
  fetchMock.mockImplementation(async (url: string) => {
    if (url.includes("fields=sheets.properties.title")) {
      return new Response(JSON.stringify({ sheets: [{ properties: { title: "Health checks" } }] }), { status });
    }
    return new Response("{}", { status });
  });
}

beforeEach(() => {
  process.env.HEALTHCHECK_TOKEN = TOKEN;
  process.env.GOOGLE_SERVICE_ACCOUNT_KEY = GOOD_KEY;
  process.env.GOOGLE_SHEET_ID = "sheet-id";
  supabaseState.serviceRoleWriter = mockServiceRoleClient;
  mockSupabaseRead.mockResolvedValue({ error: null });
  fetchMock.mockReset();
  forgetKnownSheetTabs();
  sheetsAnswers();
  global.fetch = fetchMock as unknown as typeof fetch;
});

async function report(request = healthRequest()) {
  const response = await POST(request);
  return { status: response.status, body: await response.json() };
}

const failing = (body: { checks: { name: string; ok: boolean }[] }) =>
  body.checks.filter((check) => !check.ok).map((check) => check.name);

describe("POST /api/health", () => {
  it("refuses callers without the token", async () => {
    expect((await report(healthRequest({ token: "" }))).status).toBe(401);
    expect((await report(healthRequest({ token: "wrong-token-of-same-size!" }))).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers 503 when no token is configured on the server", async () => {
    delete process.env.HEALTHCHECK_TOKEN;
    expect((await report()).status).toBe(503);
  });

  it("passes every core feature when production is set up", async () => {
    const { status, body } = await report();
    expect(status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.checks.map((check: { name: string }) => check.name)).toEqual([
      "feedback sheet",
      "contact sheet",
      "leaderboard scores",
    ]);
  });

  it("fails feedback and contact when the Google key is not JSON, the December 2026 outage", async () => {
    process.env.GOOGLE_SERVICE_ACCOUNT_KEY = '{"private_key": "-----BEGIN';
    const { status, body } = await report();
    expect(status).toBe(503);
    expect(failing(body)).toEqual(["feedback sheet", "contact sheet"]);
    expect(body.checks[0].detail).toBe("Invalid Google service account key format");
  });

  it("fails when the key or sheet id is missing", async () => {
    delete process.env.GOOGLE_SHEET_ID;
    expect(failing((await report()).body)).toEqual(["feedback sheet", "contact sheet"]);
  });

  it("fails when Google refuses the sheet", async () => {
    sheetsAnswers(403);
    const { body } = await report();
    expect(failing(body)).toEqual(["feedback sheet", "contact sheet"]);
    expect(body.checks[0].detail).toContain("status 403");
  });

  it("fails leaderboard scores when score saving is off or Supabase errors", async () => {
    supabaseState.serviceRoleWriter = null;
    expect(failing((await report()).body)).toEqual(["leaderboard scores"]);

    supabaseState.serviceRoleWriter = mockServiceRoleClient;
    mockSupabaseRead.mockResolvedValue({ error: { message: "relation does not exist" } });
    expect(failing((await report()).body)).toEqual(["leaderboard scores"]);
  });

  it("writes one probe row to the Health checks tab only when asked", async () => {
    await report();
    expect(fetchMock.mock.calls.some(([url]) => String(url).includes(":append"))).toBe(false);

    const { status, body } = await report(healthRequest({ write: true }));
    expect(status).toBe(200);
    expect(body.checks.at(-1)).toMatchObject({ name: "sheet write", ok: true });
    const append = fetchMock.mock.calls.find(([url]) => String(url).includes(":append"));
    expect(decodeURIComponent(String(append?.[0]))).toContain("'Health checks'!A:C");
    expect(String(append?.[0])).not.toContain("Game%20Feedback");
  });

  it("creates the Health checks tab when it is missing", async () => {
    fetchMock.mockImplementation(async (url: string) =>
      url.includes("fields=") ? new Response(JSON.stringify({ sheets: [] })) : new Response("{}"),
    );
    await report(healthRequest({ write: true }));
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith(":batchUpdate"))).toBe(true);
  });
});
