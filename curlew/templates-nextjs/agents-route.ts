// app/agents.md/route.ts — serve the action document from THIS site's own
// domain (agents verify claims on the domain they act on, so it must be served
// here, not from curlew's domain).
//
// The live document is kept current by Curlew. This route fetches Curlew's
// copy and re-serves it under your domain, caching it briefly and falling back
// to the snapshot committed in curlew/agents.md if Curlew is ever unreachable —
// so the document stays fresh with no pull requests, and Curlew being down
// never breaks your site. Detail pages for big catalogs are served the same
// way from app/agents/[...path]/route.ts.
import { readFile } from "node:fs/promises";
import path from "node:path";

const CURLEW_DOC = "__CURLEW_DOC_URL__"; // e.g. https://curlew.aztea.ai/d/dk_...
export const revalidate = 60;            // re-check Curlew at most once a minute

export async function GET() {
  try {
    const r = await fetch(`${CURLEW_DOC}/agents.md`, { next: { revalidate } });
    if (r.ok) {
      return new Response(await r.text(), { headers: { "content-type": "text/markdown; charset=utf-8" } });
    }
  } catch {
    // fall through to the committed snapshot
  }
  const md = await readFile(path.join(process.cwd(), "curlew", "agents.md"), "utf8");
  return new Response(md, { headers: { "content-type": "text/markdown; charset=utf-8" } });
}
