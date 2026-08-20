import { readFile } from "node:fs/promises";
import path from "node:path";

const CURLEW_DOC_URL = "https://curlew.aztea.ai/d/dk_9a59785af8b18253e22e00d2";
export const revalidate = 60;

export async function GET() {
  try {
    const fetchOptions = { cache: "force-cache" as RequestCache, next: { revalidate } };
    const response = await fetch(`${CURLEW_DOC_URL}/agents.md`, fetchOptions);
    if (response.ok) return markdown(await response.text());
  } catch {
    // Use the committed snapshot when Curlew is unavailable.
  }
  return markdown(await readFile(path.join(process.cwd(), "curlew", "agents.md"), "utf8"));
}

function markdown(body: string) {
  return new Response(body, { headers: { "content-type": "text/markdown; charset=utf-8" } });
}
