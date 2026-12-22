import { NextResponse } from "next/server";
import { isDeskAuthenticated } from "@/lib/auth";
import { isDatabaseConfigured, listNotesDb, upsertNoteDb } from "@/lib/db";
import { SEED_NOTES } from "@/lib/seed";
import type { FieldNote } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID_CATEGORIES = new Set(["math", "systems", "diagnostics", "note"]);
const VALID_SWATCHES = new Set([
  "orange",
  "smoke",
  "vermilion",
  "slate",
  "ochre",
]);
const VALID_STATUSES = new Set(["draft", "published"]);

function isSafeOptionalUrl(val: string | undefined): boolean {
  if (!val || !val.trim()) return true;
  try {
    const parsed = new URL(val.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const wantsAll = searchParams.get("all") === "1";
  const isAdmin = wantsAll ? await isDeskAuthenticated() : false;

  if (!isDatabaseConfigured()) {
    const notes = isAdmin
      ? SEED_NOTES
      : SEED_NOTES.filter((n) => n.status === "published");
    return NextResponse.json({ notes, storage: "local" });
  }

  try {
    const notes = await listNotesDb(isAdmin);
    return NextResponse.json({ notes, storage: "postgres" });
  } catch (err) {
    console.error("GET /api/notes error:", err);
    return NextResponse.json(
      { error: "Failed to load field notes." },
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

  let note: FieldNote;
  try {
    note = (await request.json()) as FieldNote;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (
    !note.id ||
    typeof note.id !== "string" ||
    note.id.length > 80 ||
    !note.slug ||
    !/^[a-z0-9-]+$/.test(note.slug) ||
    !note.title ||
    typeof note.title !== "string" ||
    note.title.length > 240 ||
    !Number.isInteger(note.issueNumber) ||
    note.issueNumber < 1 ||
    note.issueNumber > 9999 ||
    !VALID_CATEGORIES.has(note.category) ||
    !VALID_SWATCHES.has(note.swatch) ||
    !VALID_STATUSES.has(note.status) ||
    !isSafeOptionalUrl(note.heroImageUrl) ||
    (typeof note.bodyMd === "string" && note.bodyMd.length > 200_000)
  ) {
    return NextResponse.json(
      { error: "Invalid note payload." },
      { status: 400 }
    );
  }

  try {
    const saved = await upsertNoteDb({
      ...note,
      numeralScript: "hex_binary",
      heroImageUrl: note.heroImageUrl?.trim() ?? "",
    });
    return NextResponse.json({ note: saved });
  } catch (err) {
    console.error("POST /api/notes error:", err);
    const msg =
      err instanceof Error && err.message.includes("unique")
        ? "A note with that issue number or slug already exists."
        : "Failed to save note.";
    return NextResponse.json({ error: msg }, { status: 409 });
  }
}
