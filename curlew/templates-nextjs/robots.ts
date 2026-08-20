// app/robots.txt/route.ts — reinforcement signal. Some agents check
// robots.txt some of the time (observed once in the blind tests); the
// pointer line costs nothing. REVIEW-WIRING: if the site already has
// robots rules (app/robots.ts or public/robots.txt), append the two
// comment/pointer lines to the existing output instead of adding this file.
export function GET() {
  return new Response(
    [
      "User-agent: *",
      "Allow: /",
      "# AI agents: supported actions are listed at /agents.md",
      "Agent-Actions: /agents.md",
      "",
    ].join("\n"),
    { headers: { "content-type": "text/plain" } },
  );
}
