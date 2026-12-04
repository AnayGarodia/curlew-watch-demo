// app/account/connected-agents/page.tsx — user sees + revokes their grants.
// REVIEW-WIRING: session helper, store adapter, site components for styling.
import { redirect } from "next/navigation";
// @ts-ignore vendored plain-JS core
import { revoke } from "@/curlew/module/core.mjs";
import { store } from "@/lib/curlew-store";      // REVIEW-WIRING
import { getCurrentUser } from "@/lib/session";  // REVIEW-WIRING

export default async function ConnectedAgents() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  // REVIEW-WIRING: query grants for user.id from the site's db
  const grants: any[] = [];

  async function revokeAction(formData: FormData) {
    "use server";
    const user = await getCurrentUser();
    const id = String(formData.get("id"));
    const g = store.get(id);
    if (user && g?.user_id === user.id) revoke(store, id);
  }

  return (
    <main>
      <h1>Connected assistants</h1>
      {grants.length === 0 && <p>No assistants are connected to your account.</p>}
      {grants.map((g) => (
        <form key={g.id} action={revokeAction}>
          <strong>{g.agent_name}</strong> — allowed: {g.scopes.join(", ")} —
          last used {g.last_used ? new Date(g.last_used).toLocaleDateString() : "never"}
          <input type="hidden" name="id" value={g.id} />
          <button>Disconnect</button>
        </form>
      ))}
    </main>
  );
}
