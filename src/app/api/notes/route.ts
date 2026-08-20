// GET /api/notes?q= (q filters by title or body)  — list notes, optionally filtered by a search query
// POST /api/notes     — create a note { title, body }
import { NextResponse } from "next/server";
import { listNotes, addNote } from "@/lib/store";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.toLowerCase() ?? "";
  const all = listNotes();
  const notes = q
    ? all.filter((n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q))
    : all;
  return NextResponse.json({ notes });
}

export async function POST(request: Request) {
  const { title, body } = await request.json();
  if (!title) return NextResponse.json({ error: "title required" }, { status: 400 });
  const note = addNote(title, body ?? "");
  return NextResponse.json({ note }, { status: 201 });
}
