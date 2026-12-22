import crypto from "crypto";
import { cookies } from "next/headers";

export const DESK_COOKIE_NAME = "tsg_desk_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days persistent session

// In-memory brute-force limiter & TOTP replay guard (per warm serverless instance)
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const failedAttempts = new Map<string, { count: number; resetAt: number }>();
let lastAcceptedTotpStep = -1;

function getDeskPassword(): string | null {
  const pw = process.env.DESK_PASSWORD?.trim();
  return pw && pw.length > 0 ? pw : null;
}

function getTotpSecret(): string | null {
  const raw = process.env.DESK_TOTP_SECRET?.trim();
  if (!raw) return null;
  const clean = raw.replace(/[\s-]+/g, "").toUpperCase();
  return clean.length >= 16 ? clean : null;
}

function getSessionSecret(): string | null {
  const secret = process.env.DESK_SESSION_SECRET?.trim();
  if (secret && secret.length >= 16) return secret;
  const pw = getDeskPassword();
  const totp = getTotpSecret() ?? "";
  if (!pw) return null;
  return crypto
    .createHash("sha256")
    .update(`tsg-session-key::${pw}::${totp}`)
    .digest("hex");
}

export function isAuthConfigured(): boolean {
  if (process.env.NODE_ENV === "production") {
    // Production fails closed until BOTH passphrase AND TOTP MFA secret are configured
    return Boolean(getDeskPassword() && getTotpSecret());
  }
  return Boolean(getDeskPassword());
}

export function isMfaRequired(): boolean {
  return process.env.NODE_ENV === "production" || Boolean(getTotpSecret());
}

/**
 * In local development with no DESK_PASSWORD set yet, Desk stays unlocked for
 * local previewing. In production, missing secrets ALWAYS fail closed (locked).
 */
export function isLocalDevBypassAllowed(): boolean {
  return process.env.NODE_ENV !== "production" && !getDeskPassword();
}

export function verifyDeskPassword(candidate: string): boolean {
  const expected = getDeskPassword();
  if (!expected) return false;
  const a = crypto.createHash("sha256").update(candidate).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

// --- RFC 4648 Base32 decode + RFC 6238 TOTP (HMAC-SHA1, 6 digits, 30s period) ---

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Decode(input: string): Buffer {
  const clean = input.replace(/=+$/g, "").replace(/[\s-]+/g, "").toUpperCase();
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) {
      throw new Error("Invalid Base32 character in DESK_TOTP_SECRET");
    }
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

function generateHotp(secretKey: Buffer, counter: number): string {
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter), 0);
  const hmac = crypto.createHmac("sha1", secretKey).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(binary % 1_000_000).padStart(6, "0");
}

export function verifyTotpCode(candidateCode: string): boolean {
  const secretBase32 = getTotpSecret();
  if (!secretBase32) return false;

  const cleanCode = candidateCode.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(cleanCode)) return false;

  let key: Buffer;
  try {
    key = base32Decode(secretBase32);
  } catch {
    return false;
  }

  const currentStep = Math.floor(Date.now() / 1000 / 30);
  const candBuf = Buffer.from(cleanCode, "utf8");

  // Allow -1, 0, +1 step window for minor clock skew; block replay of already-used steps
  for (const delta of [-1, 0, 1]) {
    const step = currentStep + delta;
    if (step <= lastAcceptedTotpStep) continue;
    const expected = generateHotp(key, step);
    const expBuf = Buffer.from(expected, "utf8");
    if (crypto.timingSafeEqual(candBuf, expBuf)) {
      lastAcceptedTotpStep = step;
      return true;
    }
  }

  return false;
}

// --- Brute-Force Rate Limiting ---

export function getClientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export function checkLoginRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSec: number;
} {
  const now = Date.now();
  const rec = failedAttempts.get(ip);
  if (!rec || rec.resetAt <= now) {
    failedAttempts.delete(ip);
    return { allowed: true, retryAfterSec: 0 };
  }
  if (rec.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((rec.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordLoginFailure(ip: string): void {
  const now = Date.now();
  const rec = failedAttempts.get(ip);
  if (!rec || rec.resetAt <= now) {
    failedAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    rec.count += 1;
  }
}

export function clearLoginFailures(ip: string): void {
  failedAttempts.delete(ip);
}

// --- Signed Session Cookies ---

export function createSessionToken(): string {
  const secret = getSessionSecret();
  if (!secret) throw new Error("Desk auth secrets are not configured");

  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(12).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({ sub: "tsg-owner", mfa: true, nonce, exp })
  ).toString("base64url");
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
    ) as { sub?: string; mfa?: boolean; exp?: number };
    if (decoded.sub !== "tsg-owner") return false;
    if (isMfaRequired() && decoded.mfa !== true) return false;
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
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
