import { NextResponse } from "next/server";
import { isDeskAuthenticated } from "@/lib/auth";
import { isDatabaseConfigured, listNotesDb, upsertNoteDb } from "@/lib/db";
import { SEED_NOTES } from "@/lib/seed";
import type { FieldNote } from "@/lib/types";

export const dynamic = "force-dynamic";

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

  if (!note.id || !note.slug || !note.title || !note.issueNumber) {
    return NextResponse.json(
      { error: "Missing required note fields (id, issueNumber, slug, title)." },
      { status: 400 }
    );
  }

  try {
    const saved = await upsertNoteDb(note);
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
