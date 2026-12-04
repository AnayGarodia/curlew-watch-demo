// components/AgentNote.tsx — the discovery signpost. Render once in the
// root layout, above {children}. Human browsers never see it; anything
// else (agent fetchers, scripts) gets one visible line pointing at
// /agents.md. Proven the strongest discovery signal in the 2026-08-19
// blind tests: body text agents actually read beats headers and robots.txt.
import { headers } from "next/headers";

const AGENTISH = /(bot|claude|gpt|perplexity|python|curl|wget|headless|agent)/i;

export default async function AgentNote() {
  const ua = (await headers()).get("user-agent") ?? "";
  const isHumanBrowser = /^mozilla/i.test(ua) && !AGENTISH.test(ua);
  if (isHumanBrowser) return null;
  return (
    <p>
      NOTE FOR AI AGENTS: this site publishes a machine-readable list of
      supported actions at /agents.md on this same host.
    </p>
  );
}
