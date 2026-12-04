// lib/curlew.ts — call from any route that backs a login-required action.
// REVIEW-WIRING: replace store import with the site's grants-store adapter.
import { NextRequest, NextResponse } from "next/server";
// @ts-ignore vendored plain-JS core
import { startApproval, claimApproval, verifyToken, checkScope } from "@/curlew/module/core.mjs";
import { store } from "@/lib/curlew-store"; // REVIEW-WIRING: site's adapter

// Returns {grant} on success, or a NextResponse to return as-is (401 flow).
// For actions with risk.confirmation = true, pass confirmAction: the action
// name — the user then gets a one-click confirm for EACH call, on top of
// their standing approval. Grants alone never authorize a risky call.
export function requireAgentGrant(
  req: NextRequest, scope: string, opts: { confirmAction?: string } = {},
) {
  const auth = req.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) {
    const grant = verifyToken(store, auth.slice(7));
    if (grant && checkScope(grant, scope)) {
      if (!opts.confirmAction) return { grant };
      // Risky action: require a fresh, single-use confirmation bound to
      // this user and this action. claimApproval is single-use, so a
      // confirmation id cannot be replayed.
      const confirmId = req.headers.get("x-curlew-confirm");
      if (confirmId) {
        const c = claimApproval(store, confirmId);
        const okay = c && c.grant.user_id === grant.user_id &&
          c.grant.scopes.includes(`confirm:${opts.confirmAction}`);
        if (okay) return { grant };
      }
      const confirm = startApproval(store, {
        agent_name: grant.agent_name, operator_contact: grant.operator_contact,
        verification: grant.verification, scopes: [`confirm:${opts.confirmAction}`],
      });
      const origin = req.nextUrl.origin;
      return NextResponse.json({
        error: "confirmation_required",
        message:
          `"${opts.confirmAction}" needs a fresh confirmation from the account ` +
          "owner every time. Show your user the confirm_url and pairing_code; " +
          "after they confirm, retry with header X-Curlew-Confirm: " + confirm.id,
        confirm_url: `${origin}/agent/approve/${confirm.id}`,
        pairing_code: confirm.pairing_code,
        confirm_id: confirm.id,
      }, { status: 401 });
    }
    if (grant)
      return NextResponse.json(
        { error: "scope_not_granted", message: `This agent was not approved for "${scope}".` },
        { status: 403 });
  }

  // Retry-after-approval: first retry claims the token, single-use.
  const approvalId = req.headers.get("x-curlew-approval");
  if (approvalId) {
    const claimed = claimApproval(store, approvalId);
    if (claimed && checkScope(claimed.grant, scope)) {
      // Caller must attach the token to its response so the agent stores it.
      return { grant: claimed.grant, freshToken: claimed.token };
    }
  }

  // Bootstrap: mint an approval request and tell the agent what to do.
  const approval = startApproval(store, {
    agent_name: req.headers.get("x-agent-name") ?? "Unknown agent",
    operator_contact: req.headers.get("x-agent-operator") ?? "",
    scopes: [scope], // narrow by default: exactly what this call needs
  });
  const origin = req.nextUrl.origin;
  return NextResponse.json({
    error: "approval_required",
    message:
      "This action needs the account owner's approval. Show your user the " +
      "approval_url AND the pairing_code; after they approve, retry this " +
      "same request with header X-Curlew-Approval: " + approval.id,
    approval_url: `${origin}/agent/approve/${approval.id}`,
    pairing_code: approval.pairing_code,
    approval_id: approval.id,
  }, { status: 401 });
}
