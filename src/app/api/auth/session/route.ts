import { NextResponse } from "next/server";
import {
  isAuthConfigured,
  isDeskAuthenticated,
  isLocalDevBypassAllowed,
  isMfaRequired,
} from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isDeskAuthenticated();
  return NextResponse.json(
    {
      authenticated,
      authConfigured: isAuthConfigured(),
      mfaRequired: isMfaRequired(),
      dbConfigured: isDatabaseConfigured(),
      localBypass: isLocalDevBypassAllowed(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    }
  );
}
