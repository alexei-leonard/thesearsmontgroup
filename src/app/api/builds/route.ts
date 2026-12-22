import { NextResponse } from "next/server";
import { isDeskAuthenticated } from "@/lib/auth";
import { isDatabaseConfigured, listBuildsDb, upsertBuildDb } from "@/lib/db";
import { SEED_BUILDS } from "@/lib/seed";
import type { BuildProject } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_KINDS = new Set(["b2b", "public", "private"]);
const VALID_STATUSES = new Set(["live", "beta", "private"]);
const VALID_SWATCHES = new Set([
  "orange",
  "smoke",
  "vermilion",
  "slate",
  "ochre",
]);

function isSafeHttpUrl(val: string): boolean {
  try {
    const parsed = new URL(val.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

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

  if (
    !build.id ||
    typeof build.id !== "string" ||
    build.id.length > 80 ||
    !build.name ||
    typeof build.name !== "string" ||
    build.name.length > 120 ||
    !build.url ||
    !isSafeHttpUrl(build.url) ||
    !VALID_KINDS.has(build.kind) ||
    !VALID_STATUSES.has(build.status) ||
    !VALID_SWATCHES.has(build.swatch)
  ) {
    return NextResponse.json(
      { error: "Invalid build payload or URL protocol." },
      { status: 400 }
    );
  }

  try {
    const saved = await upsertBuildDb({
      ...build,
      url: build.url.trim(),
      specs: Array.isArray(build.specs)
        ? build.specs.slice(0, 10).map((s) => String(s).slice(0, 48))
        : [],
    });
    return NextResponse.json({ build: saved });
  } catch (err) {
    console.error("POST /api/builds error:", err);
    return NextResponse.json(
      { error: "Failed to save build." },
      { status: 500 }
    );
  }
}
