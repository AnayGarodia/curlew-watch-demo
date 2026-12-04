import { NextResponse } from "next/server";
import { getNote } from "@/lib/store";
import { readPins, writePins } from "@/lib/pins";

type Context = { params: Promise<{ note_id: string }> };

async function noteId(context: Context) {
  return (await context.params).note_id;
}

export async function POST(_request: Request, context: Context) {
  const id = await noteId(context);
  if (!getNote(id)) {
    return NextResponse.json({ error: "NOTE_NOT_FOUND" }, { status: 404 });
  }
  try {
    const current = await readPins();
    const pinned = current.includes(id) ? current : [...current, id];
    await writePins(pinned);
    return NextResponse.json({ pinned });
  } catch {
    return NextResponse.json({ error: "INVALID_PIN_STATE" }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: Context) {
  const id = await noteId(context);
  if (!getNote(id)) {
    return NextResponse.json({ error: "NOTE_NOT_FOUND" }, { status: 404 });
  }
  try {
    const pinned = (await readPins()).filter((pin) => pin !== id);
    await writePins(pinned);
    return NextResponse.json({ pinned });
  } catch {
    return NextResponse.json({ error: "INVALID_PIN_STATE" }, { status: 400 });
  }
}
