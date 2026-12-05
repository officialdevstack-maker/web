import "server-only";
import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scryptSync,
} from "node:crypto";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { SpursAuth, type TokenSet } from "@spurs/auth";

const SESSION_COOKIE = "spur_music_session";
const OIDC_COOKIE = "spur_music_oidc";
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;
const OIDC_TTL_SECONDS = 10 * 60;

type AuthConfig = {
  appUrl: URL;
  issuer: string;
  clientId: string;
  clientSecret: string;
  sessionSecret: string;
  adminSubjects: Set<string>;
};

type PendingLogin = {
  state: string;
  nonce: string;
  codeVerifier: string;
  redirectUri: string;
  returnTo: string;
  expiresAt: number;
};

type SealedSession = {
  sub: string;
  name?: string;
  email?: string;
  emailVerified: boolean;
  idToken?: string;
  refreshToken?: string;
  expiresAt: number;
};

export type Session = {
  id: string;
  name: string;
  email?: string;
  role: "listener" | "admin";
};

let cachedKey: { secret: string; key: Buffer } | undefined;

function authConfig(): AuthConfig {
  const appUrlValue = process.env.APP_URL;
  const issuer = process.env.ACCOUNTS_ISSUER;
  const clientId = process.env.ACCOUNTS_CLIENT_ID;
  const clientSecret = process.env.ACCOUNTS_CLIENT_SECRET;
  const sessionSecret = process.env.SESSION_SECRET;

  if (!appUrlValue || !issuer || !clientId || !clientSecret) {
    throw new Error(
      "Configure APP_URL, ACCOUNTS_ISSUER, ACCOUNTS_CLIENT_ID, and ACCOUNTS_CLIENT_SECRET.",
    );
  }
  if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.");
  }

  const appUrl = new URL(appUrlValue);
  if (
    appUrl.pathname !== "/" ||
    appUrl.search ||
    appUrl.hash ||
    (process.env.NODE_ENV === "production" && appUrl.protocol !== "https:")
  ) {
    throw new Error("APP_URL must be an origin (use HTTPS in production).");
  }

  const issuerUrl = new URL(issuer);
  if (
    process.env.NODE_ENV === "production" &&
    issuerUrl.protocol !== "https:"
  ) {
    throw new Error("ACCOUNTS_ISSUER must use HTTPS in production.");
  }

  const adminSubjects = new Set(
    (process.env.SPUR_MUSIC_ADMIN_SUBJECTS ?? "")
      .split(",")
      .map((subject) => subject.trim())
      .filter(Boolean),
  );

  return { appUrl, issuer, clientId, clientSecret, sessionSecret, adminSubjects };
}

function authClient(config: AuthConfig) {
  return new SpursAuth({
    issuer: config.issuer,
    clientId: config.clientId,
    clientSecret: config.clientSecret,
    redirectUri: new URL("/auth/callback", config.appUrl).toString(),
    postLogoutRedirectUri: new URL("/signed-out", config.appUrl).toString(),
    scope: "openid profile email offline_access",
    storage: "memory",
  });
}

function encryptionKey(secret: string): Buffer {
  if (cachedKey?.secret !== secret) {
    cachedKey = {
      secret,
      key: scryptSync(secret, "spur-music-session-v1", 32),
    };
  }
  return cachedKey.key;
}

function seal(value: unknown, secret: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(secret), iv);
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(value), "utf8"),
    cipher.final(),
  ]);
  return [iv, cipher.getAuthTag(), ciphertext]
    .map((part) => part.toString("base64url"))
    .join(".");
}

function unseal<T>(value: string, secret: string): T {
  const [encodedIv, encodedTag, encodedCiphertext, extra] = value.split(".");
  if (!encodedIv || !encodedTag || !encodedCiphertext || extra !== undefined) {
    throw new Error("Invalid encrypted session.");
  }

  const iv = Buffer.from(encodedIv, "base64url");
  const tag = Buffer.from(encodedTag, "base64url");
  const ciphertext = Buffer.from(encodedCiphertext, "base64url");
  if (
    iv.length !== 12 ||
    tag.length !== 16 ||
    ciphertext.length === 0 ||
    iv.toString("base64url") !== encodedIv ||
    tag.toString("base64url") !== encodedTag ||
    ciphertext.toString("base64url") !== encodedCiphertext
  ) {
    throw new Error("Invalid encrypted session.");
  }

  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(secret), iv);
  decipher.setAuthTag(tag);
  return JSON.parse(
    Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString(
      "utf8",
    ),
  ) as T;
}

function safeReturnTo(value: string | null, appUrl: URL): string {
  if (!value || value.length > 512) return "/";
  try {
    const destination = new URL(value, appUrl);
    if (
      destination.origin !== appUrl.origin ||
      destination.pathname === "/auth" ||
      destination.pathname.startsWith("/auth/")
    ) {
      return "/";
    }
    return `${destination.pathname}${destination.search}${destination.hash}`;
  } catch {
    return "/";
  }
}

export function cookieOptions(maxAge: number) {
  const appUrlValue = process.env.APP_URL;
  if (!appUrlValue) throw new Error("APP_URL is not configured.");
  return {
    httpOnly: true,
    secure: new URL(appUrlValue).protocol === "https:",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export function beginSignIn(returnTo: string | null) {
  const config = authConfig();
  const client = authClient(config);
  return client.createAuthorizationRequest().then((request) => ({
    url: request.url,
    cookie: seal(
      {
        state: request.state,
        nonce: request.nonce,
        codeVerifier: request.codeVerifier,
        redirectUri: request.redirectUri,
        returnTo: safeReturnTo(returnTo, config.appUrl),
        expiresAt: Date.now() + OIDC_TTL_SECONDS * 1000,
      } satisfies PendingLogin,
      config.sessionSecret,
    ),
  }));
}

export async function finishSignIn(
  callbackUrl: string,
  pendingCookie: string | undefined,
): Promise<{ cookie: string; returnTo: string }> {
  const config = authConfig();
  if (!pendingCookie) throw new Error("Sign-in request is missing.");

  const pending = unseal<PendingLogin>(pendingCookie, config.sessionSecret);
  const callback = new URL(callbackUrl);
  if (
    Date.now() > pending.expiresAt ||
    !pending.state ||
    callback.searchParams.get("state") !== pending.state
  ) {
    throw new Error("Sign-in request expired or did not match.");
  }
  if (callback.searchParams.has("error")) {
    throw new Error("Sign-in was not completed.");
  }

  const tokens: TokenSet = await authClient(config).exchangeCode(callback, {
    state: pending.state,
    nonce: pending.nonce,
    codeVerifier: pending.codeVerifier,
    redirectUri: pending.redirectUri,
  });
  const claims = tokens.claims;
  if (!claims || typeof claims.sub !== "string" || !claims.sub) {
    throw new Error("Spur Accounts did not return a verified identity.");
  }

  const session: SealedSession = {
    sub: claims.sub,
    ...(typeof claims.name === "string" && { name: claims.name }),
    ...(typeof claims.email === "string" && { email: claims.email }),
    emailVerified: claims.email_verified === true,
    ...(tokens.idToken && { idToken: tokens.idToken }),
    ...(tokens.refreshToken && { refreshToken: tokens.refreshToken }),
    expiresAt: Date.now() + SESSION_TTL_SECONDS * 1000,
  };
  const cookie = seal(session, config.sessionSecret);
  if (Buffer.byteLength(cookie) > 3500) {
    throw new Error("The Spur Accounts session is too large to store securely.");
  }

  return {
    cookie,
    returnTo: safeReturnTo(pending.returnTo, config.appUrl),
  };
}

export function sessionFromCookie(
  value: string | undefined,
): SealedSession | null {
  if (!value) return null;
  const config = authConfig();
  try {
    const session = unseal<SealedSession>(value, config.sessionSecret);
    if (
      typeof session.sub !== "string" ||
      !session.sub ||
      typeof session.expiresAt !== "number" ||
      session.expiresAt <= Date.now()
    ) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const sealed = cookieStore.get(SESSION_COOKIE)?.value;
  if (sealed) {
    const config = authConfig();
    const session = sessionFromCookie(sealed);
    if (session) {
      return {
        id: session.sub,
        name: session.name || session.email || "Spur listener",
        email: session.email,
        role: config.adminSubjects.has(session.sub) ? "admin" : "listener",
      };
    }
  }

  if (process.env.NODE_ENV !== "production") {
    const devRole = cookieStore.get("spur_dev_role")?.value;
    if (devRole === "admin") {
      return { id: "dev-admin", name: "Dev Admin", role: "admin" };
    }
    if (devRole === "listener") {
      return { id: "dev-user", name: "Dev Listener", role: "listener" };
    }
  }
  return null;
}

export async function endSignIn(value: string | undefined): Promise<string> {
  const config = authConfig();
  const signedOutUrl = new URL("/signed-out", config.appUrl).toString();
  const session = sessionFromCookie(value);
  if (!session) return signedOutUrl;

  const client = authClient(config);
  if (session.refreshToken) await client.revoke(session.refreshToken);
  if (!session.idToken) return signedOutUrl;
  return client.endSessionUrl({
    idTokenHint: session.idToken,
    postLogoutRedirectUri: signedOutUrl,
  });
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "admin") notFound();
  return session;
}

export const authCookieNames = {
  session: SESSION_COOKIE,
  oidc: OIDC_COOKIE,
};

export const authCookieTtl = {
  session: SESSION_TTL_SECONDS,
  oidc: OIDC_TTL_SECONDS,
};
