import { NextResponse } from "next/server";
import { readPins } from "@/lib/pins";

export async function GET() {
  try {
    return NextResponse.json({ pinned: await readPins() });
  } catch {
    return NextResponse.json({ error: "INVALID_PIN_STATE" }, { status: 400 });
  }
}
