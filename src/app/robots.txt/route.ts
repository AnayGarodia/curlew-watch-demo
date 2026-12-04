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
