// GET /api/notes/[id]    — view one note by id
// PATCH /api/notes/[id]  — edit a note's title/body by id
// DELETE /api/notes/[id] — delete a note by id
import { NextResponse } from "next/server";
import { getNote, deleteNote, updateNote } from "@/lib/store";

type Context = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Context) {
  const note = getNote((await params).id);
  if (!note) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ note });
}

export async function PATCH(request: Request, { params }: Context) {
  const { title, body } = await request.json();
  const note = updateNote((await params).id, { title, body });
  if (!note) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ note });
}

export async function DELETE(_req: Request, { params }: Context) {
  const ok = deleteNote((await params).id);
  if (!ok) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
