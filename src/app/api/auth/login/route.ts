import { NextResponse } from "next/server";
import {
  createSessionToken,
  DESK_COOKIE_NAME,
  deskCookieOptions,
  isAuthConfigured,
  verifyDeskPassword,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!isAuthConfigured()) {
    return NextResponse.json(
      { error: "Desk authentication is not configured in environment variables." },
      { status: 503 }
    );
  }

  let body: { password?: string };
  try {
    body = (await request.json()) as { password?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const candidate = typeof body.password === "string" ? body.password : "";
  if (!candidate || !verifyDeskPassword(candidate)) {
    return NextResponse.json(
      { error: "Invalid passphrase." },
      { status: 401 }
    );
  }

  const token = createSessionToken();
  const response = NextResponse.json({ ok: true });
  response.cookies.set(DESK_COOKIE_NAME, token, deskCookieOptions());
  return response;
}
