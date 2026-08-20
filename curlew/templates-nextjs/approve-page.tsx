// app/agent/approve/[id]/page.tsx — the approval screen.
// REVIEW-WIRING: restyle with the site's own layout/button components and
// replace getCurrentUser with the site's session helper. Copy below is
// load-bearing (anti-phishing); keep its meaning when restyling.
import { redirect } from "next/navigation";
// @ts-ignore vendored plain-JS core
import { approve, deny } from "@/curlew/module/core.mjs";
import { store } from "@/lib/curlew-store";      // REVIEW-WIRING
import { getCurrentUser } from "@/lib/session";  // REVIEW-WIRING

export default async function ApprovePage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/agent/approve/${params.id}`); // site's own login
  const a = store.get(params.id);
  if (!a || a.kind !== "approval" || a.status !== "pending")
    return <main><h1>This approval request is no longer active.</h1></main>;

  async function act(formData: FormData) {
    "use server";
    const user = await getCurrentUser();
    if (!user) return;
    if (formData.get("decision") === "approve") approve(store, params.id, user.id);
    else deny(store, params.id);
    redirect("/account/connected-agents");
  }

  const verified = a.verification !== "unverified";
  const confirmOf = a.scopes.length === 1 && a.scopes[0].startsWith("confirm:")
    ? a.scopes[0].slice("confirm:".length) : null;
  if (confirmOf) {
    // One-click confirm for a single risky action under an existing approval.
    return (
      <main>
        <h1>Confirm this action</h1>
        <p>
          <strong>{a.agent_name}</strong> wants to run <strong>{confirmOf}</strong> on
          your account, right now, once. Your assistant is showing you this code:{" "}
          <strong style={{ fontSize: "1.5em", letterSpacing: "0.2em" }}>{a.pairing_code}</strong>
        </p>
        <p><strong>Only confirm if you just asked for this and the codes match.</strong></p>
        <form action={act}>
          <button name="decision" value="approve">Confirm</button>{" "}
          <button name="decision" value="deny">No</button>
        </form>
      </main>
    );
  }
  return (
    <main>
      <h1>An assistant is asking for access</h1>
      <p>
        An assistant calling itself <strong>{a.agent_name}</strong>
        {a.operator_contact ? <> (run by {a.operator_contact})</> : null}
        {verified ? " — identity verified" : " — identity NOT verified"} wants
        permission to:
      </p>
      <ul>{a.scopes.map((s: string) => <li key={s}>{s}</li>)}</ul>
      <p>
        Your assistant is showing you this code:{" "}
        <strong style={{ fontSize: "1.5em", letterSpacing: "0.2em" }}>{a.pairing_code}</strong>
      </p>
      <p>
        <strong>Only approve if you just asked an assistant to do this and the
        codes match.</strong> If this arrived by email or message, do not approve.
      </p>
      <form action={act}>
        <button name="decision" value="approve">Approve</button>{" "}
        <button name="decision" value="deny">No</button>
      </form>
    </main>
  );
}
