import { readFile } from "node:fs/promises";
import path from "node:path";

const CURLEW_DOC_URL = "https://curlew.aztea.ai/d/dk_9a59785af8b18253e22e00d2";
export const revalidate = 60;
type Context = { params: Promise<{ path: string[] }> };

export async function GET(_request: Request, { params }: Context) {
  const parts = (await params).path;
  if (parts.length !== 1 || !/^[a-zA-Z0-9_-]+\.md$/.test(parts[0])) {
    return new Response("Not found", { status: 404 });
  }
  const file = parts[0];
  const fetchOptions = { cache: "force-cache" as RequestCache, next: { revalidate } };
  try {
    const response = await fetch(`${CURLEW_DOC_URL}/agents/${file}`, fetchOptions);
    if (response.ok) return markdown(await response.text());
  } catch {
    // Use a committed detail snapshot when one exists.
  }
  try {
    return markdown(await readFile(path.join(process.cwd(), "curlew", "agents", file), "utf8"));
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

function markdown(body: string) {
  return new Response(body, { headers: { "content-type": "text/markdown; charset=utf-8" } });
}
