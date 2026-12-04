import { cookies } from "next/headers";

const COOKIE_NAME = "curlew_pins";

export async function readPins(): Promise<string[]> {
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value) return [];

  const parsed: unknown = JSON.parse(decodeURIComponent(value));
  if (!Array.isArray(parsed) || !parsed.every((id) => typeof id === "string")) {
    throw new Error("INVALID_PIN_STATE");
  }
  return [...new Set(parsed)];
}

export async function writePins(pins: string[]): Promise<void> {
  (await cookies()).set(COOKIE_NAME, encodeURIComponent(JSON.stringify(pins)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}
