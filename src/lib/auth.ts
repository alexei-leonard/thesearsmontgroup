import crypto from "crypto";
import { cookies } from "next/headers";

export const DESK_COOKIE_NAME = "tsg_desk_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days persistent login

function getDeskPassword(): string | null {
  const pw = process.env.DESK_PASSWORD?.trim();
  return pw && pw.length > 0 ? pw : null;
}

function getSessionSecret(): string | null {
  const secret = process.env.DESK_SESSION_SECRET?.trim();
  if (secret && secret.length >= 16) return secret;
  // Derive deterministic signing key from DESK_PASSWORD if DESK_SESSION_SECRET isn't set
  const pw = getDeskPassword();
  if (!pw) return null;
  return crypto
    .createHash("sha256")
    .update(`tsg-session-key::${pw}`)
    .digest("hex");
}

export function isAuthConfigured(): boolean {
  return Boolean(getDeskPassword());
}

/**
 * In local development with no DESK_PASSWORD set yet, Desk stays unlocked for
 * previewing. In production, missing DESK_PASSWORD fails closed (locked).
 */
export function isLocalDevBypassAllowed(): boolean {
  return process.env.NODE_ENV !== "production" && !isAuthConfigured();
}

export function verifyDeskPassword(candidate: string): boolean {
  const expected = getDeskPassword();
  if (!expected) return false;
  const a = crypto.createHash("sha256").update(candidate).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken(): string {
  const secret = getSessionSecret();
  if (!secret) throw new Error("DESK_PASSWORD is not configured");

  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ sub: "tsg-owner", exp })).toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const secret = getSessionSecret();
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { sub?: string; exp?: number };
    if (decoded.sub !== "tsg-owner") return false;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function isDeskAuthenticated(): Promise<boolean> {
  if (isLocalDevBypassAllowed()) return true;
  const store = await cookies();
  const token = store.get(DESK_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function deskCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
