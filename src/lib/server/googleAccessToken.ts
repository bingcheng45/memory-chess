import "server-only";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const TOKEN_LIFETIME_SECONDS = 3600;

interface ServiceAccount {
  client_email: string;
  private_key: string;
}

function base64UrlFromBytes(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlFromJson(value: object): string {
  return base64UrlFromBytes(new TextEncoder().encode(JSON.stringify(value)));
}

function assertServiceAccount(credentials: object): asserts credentials is ServiceAccount {
  const { client_email: email, private_key: key } = credentials as Partial<ServiceAccount>;
  if (typeof email !== "string" || !email || typeof key !== "string" || !key) {
    throw new Error("Google service account key needs client_email and private_key");
  }
}

async function importPrivateKey(pem: string): Promise<CryptoKey> {
  const body = pem
    .replace(/\\n/g, "")
    .replace(/-----(BEGIN|END) PRIVATE KEY-----/g, "")
    .replace(/\s+/g, "");
  const der = Uint8Array.from(atob(body), (char) => char.charCodeAt(0));
  return crypto.subtle.importKey(
    "pkcs8",
    der,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
}

/** Builds the signed JWT a service account trades for an access token (RFC 7523). */
export async function signServiceAccountJwt(
  credentials: object,
  scope: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
): Promise<string> {
  assertServiceAccount(credentials);
  const header = base64UrlFromJson({ alg: "RS256", typ: "JWT" });
  const claims = base64UrlFromJson({
    iss: credentials.client_email,
    scope,
    aud: TOKEN_URL,
    iat: nowSeconds,
    exp: nowSeconds + TOKEN_LIFETIME_SECONDS,
  });
  const unsigned = `${header}.${claims}`;
  const key = await importPrivateKey(credentials.private_key);
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(unsigned),
  );
  return `${unsigned}.${base64UrlFromBytes(new Uint8Array(signature))}`;
}

/**
 * Gets a Google access token for a service account with Web Crypto and fetch only.
 * google-auth-library does not run on Cloudflare Workers, so it is not used here.
 */
export async function getGoogleAccessToken(credentials: object, scope: string): Promise<string> {
  const assertion = await signServiceAccountJwt(credentials, scope);
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!response.ok) {
    throw new Error(`Google token request failed with status ${response.status}`);
  }
  const data = (await response.json()) as { access_token?: unknown };
  if (typeof data.access_token !== "string" || !data.access_token) {
    throw new Error("Google token response had no access token");
  }
  return data.access_token;
}
