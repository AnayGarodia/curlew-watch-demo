// DELETE /api/notes/[id] — delete a note by id
import { NextResponse } from "next/server";
import { deleteNote } from "@/lib/store";

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const ok = deleteNote(params.id);
  if (!ok) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
