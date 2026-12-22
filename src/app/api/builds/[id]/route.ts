import { NextResponse } from "next/server";
import { isDeskAuthenticated } from "@/lib/auth";
import { deleteBuildDb, isDatabaseConfigured } from "@/lib/db";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Missing build id." }, { status: 400 });
  }

  try {
    await deleteBuildDb(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/builds/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete build." },
      { status: 500 }
    );
  }
}
