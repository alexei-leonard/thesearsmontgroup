import { NextResponse } from "next/server";
import {
  isAuthConfigured,
  isDeskAuthenticated,
  isLocalDevBypassAllowed,
} from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isDeskAuthenticated();
  return NextResponse.json({
    authenticated,
    authConfigured: isAuthConfigured(),
    dbConfigured: isDatabaseConfigured(),
    localBypass: isLocalDevBypassAllowed(),
  });
}
