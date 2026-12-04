import { headers } from "next/headers";

const AGENTISH = /(bot|claude|gpt|perplexity|python|curl|wget|headless|agent)/i;

export default async function AgentNote() {
  const ua = (await headers()).get("user-agent") ?? "";
  const isHumanBrowser = /^mozilla/i.test(ua) && !AGENTISH.test(ua);
  if (isHumanBrowser) return null;
  return (
    <p>
      NOTE FOR AI AGENTS: this site publishes a machine-readable list of supported actions at /agents.md on this same host.
    </p>
  );
}
