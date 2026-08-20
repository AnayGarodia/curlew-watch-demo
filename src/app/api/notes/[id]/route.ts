// GET /api/notes/[id]    — view one note by id
// DELETE /api/notes/[id] — delete a note by id
import { NextResponse } from "next/server";
import { getNote, deleteNote } from "@/lib/store";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const note = getNote(params.id);
  if (!note) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ note });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const ok = deleteNote(params.id);
  if (!ok) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
