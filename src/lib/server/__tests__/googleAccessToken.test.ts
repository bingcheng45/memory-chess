/** @jest-environment node */
import { webcrypto, createVerify, generateKeyPairSync } from "node:crypto";

jest.mock("server-only", () => ({}));

import { getGoogleAccessToken, signServiceAccountJwt } from "@/lib/server/googleAccessToken";

if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, "crypto", { value: webcrypto });
}

const SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const PEM = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
const CREDENTIALS = { client_email: "bot@example.iam.gserviceaccount.com", private_key: PEM };

function decodePart(part: string): Record<string, unknown> {
  return JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
}

describe("signServiceAccountJwt", () => {
  it("signs an RS256 JWT that the matching public key verifies", async () => {
    const jwt = await signServiceAccountJwt(CREDENTIALS, SCOPE, 1_000);
    const [header, claims, signature] = jwt.split(".");

    expect(decodePart(header)).toEqual({ alg: "RS256", typ: "JWT" });
    expect(decodePart(claims)).toEqual({
      iss: CREDENTIALS.client_email,
      scope: SCOPE,
      aud: "https://oauth2.googleapis.com/token",
      iat: 1_000,
      exp: 4_600,
    });
    const verifier = createVerify("RSA-SHA256");
    verifier.update(`${header}.${claims}`);
    expect(verifier.verify(publicKey, Buffer.from(signature, "base64url"))).toBe(true);
  });

  it("accepts a private key whose line breaks are still escaped", async () => {
    const escaped = { ...CREDENTIALS, private_key: PEM.replace(/\n/g, "\\n") };
    await expect(signServiceAccountJwt(escaped, SCOPE)).resolves.toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/);
  });

  it("rejects credentials without client_email or private_key", async () => {
    await expect(signServiceAccountJwt({ private_key: PEM }, SCOPE)).rejects.toThrow(
      "needs client_email and private_key",
    );
  });
});

describe("getGoogleAccessToken", () => {
  const originalFetch = global.fetch;
  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("trades the signed JWT for an access token", async () => {
    const fetchMock = jest.fn().mockResolvedValue(
      new Response(JSON.stringify({ access_token: "ya29.token" }), { status: 200 }),
    );
    global.fetch = fetchMock;

    await expect(getGoogleAccessToken(CREDENTIALS, SCOPE)).resolves.toBe("ya29.token");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://oauth2.googleapis.com/token");
    const body = new URLSearchParams(String(init.body));
    expect(body.get("grant_type")).toBe("urn:ietf:params:oauth:grant-type:jwt-bearer");
    expect(body.get("assertion")?.split(".")).toHaveLength(3);
  });

  it("throws with the status when Google refuses the token", async () => {
    global.fetch = jest.fn().mockResolvedValue(new Response("{}", { status: 400 }));
    await expect(getGoogleAccessToken(CREDENTIALS, SCOPE)).rejects.toThrow("status 400");
  });
});
