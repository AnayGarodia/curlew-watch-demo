// GET /api/notes/[id]    — view one note by id
// PATCH /api/notes/[id]  — edit a note's title/body by id
// DELETE /api/notes/[id] — delete a note by id
import { NextResponse } from "next/server";
import { getNote, deleteNote, updateNote } from "@/lib/store";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const note = getNote(params.id);
  if (!note) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ note });
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const { title, body } = await request.json();
  const note = updateNote(params.id, { title, body });
  if (!note) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ note });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const ok = deleteNote(params.id);
  if (!ok) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
