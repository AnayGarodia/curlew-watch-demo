// GET /api/notes  — list all notes
// POST /api/notes — create a note { title, body }
import { NextResponse } from "next/server";
import { listNotes, addNote } from "@/lib/store";

export async function GET() {
  return NextResponse.json({ notes: listNotes() });
}

export async function POST(request: Request) {
  const { title, body } = await request.json();
  if (!title) return NextResponse.json({ error: "title required" }, { status: 400 });
  const note = addNote(title, body ?? "");
  return NextResponse.json({ note }, { status: 201 });
}
