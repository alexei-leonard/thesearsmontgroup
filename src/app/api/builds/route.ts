import { NextResponse } from "next/server";
import { isDeskAuthenticated } from "@/lib/auth";
import { isDatabaseConfigured, listBuildsDb, upsertBuildDb } from "@/lib/db";
import { SEED_BUILDS } from "@/lib/seed";
import type { BuildProject } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ builds: SEED_BUILDS, storage: "local" });
  }

  try {
    const builds = await listBuildsDb();
    return NextResponse.json({ builds, storage: "postgres" });
  } catch (err) {
    console.error("GET /api/builds error:", err);
    return NextResponse.json(
      { error: "Failed to load builds." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const isAdmin = await isDeskAuthenticated();
  if (!isAdmin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured." },
      { status: 503 }
    );
  }

  let build: BuildProject;
  try {
    build = (await request.json()) as BuildProject;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!build.id || !build.name || !build.url) {
    return NextResponse.json(
      { error: "Missing required build fields (id, name, url)." },
      { status: 400 }
    );
  }

  try {
    const saved = await upsertBuildDb(build);
    return NextResponse.json({ build: saved });
  } catch (err) {
    console.error("POST /api/builds error:", err);
    return NextResponse.json(
      { error: "Failed to save build." },
      { status: 500 }
    );
  }
}
