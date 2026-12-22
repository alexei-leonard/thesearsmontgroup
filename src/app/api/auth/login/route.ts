import { NextResponse } from "next/server";
import {
  checkLoginRateLimit,
  clearLoginFailures,
  createSessionToken,
  DESK_COOKIE_NAME,
  deskCookieOptions,
  getClientIp,
  isAuthConfigured,
  isMfaRequired,
  recordLoginFailure,
  verifyDeskPassword,
  verifyTotpCode,
} from "@/lib/auth";

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(request: Request) {
  if (!isAuthConfigured()) {
    return NextResponse.json(
      {
        error:
          "Desk MFA is not fully configured. Set DESK_PASSWORD and DESK_TOTP_SECRET in environment variables.",
      },
      { status: 503 }
    );
  }

  const ip = getClientIp(request);
  const limit = checkLoginRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many failed attempts. Locked for ${Math.ceil(limit.retryAfterSec / 60)} min.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSec) },
      }
    );
  }

  let body: { password?: string; totpCode?: string };
  try {
    body = (await request.json()) as { password?: string; totpCode?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const candidatePw = typeof body.password === "string" ? body.password : "";
  const candidateCode = typeof body.totpCode === "string" ? body.totpCode : "";

  const pwValid = candidatePw.length > 0 && verifyDeskPassword(candidatePw);
  const mfaNeeded = isMfaRequired();
  const totpValid = mfaNeeded ? verifyTotpCode(candidateCode) : true;

  if (!pwValid || !totpValid) {
    recordLoginFailure(ip);
    // Constant delay slows down automated brute-forcing and hides which factor failed
    await sleep(600);
    return NextResponse.json(
      { error: "Invalid passphrase or authenticator code." },
      { status: 401 }
    );
  }

  clearLoginFailures(ip);
  const token = createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(DESK_COOKIE_NAME, token, deskCookieOptions());
  return response;
}
