// Curlew sign-in core: approval flow, agent tokens, scope checks.
// Framework-agnostic and storage-agnostic. This file is the audited part;
// per-site code is only thin wiring around it. Storage is anything with:
//   get(id) -> record | undefined
//   put(id, record) -> void
//   findByTokenHash(hash) -> grant | undefined
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

const APPROVAL_TTL_MS = 15 * 60 * 1000;          // user has 15 min to approve
const DEFAULT_GRANT_DAYS = 30;

const sha256 = (s) => createHash("sha256").update(s).digest("hex");

// Agent calls a login-required action with no token -> the wiring calls this
// and returns 401 with the result. verification is what the wiring could
// establish about the agent: "agentid" | "signed_request" | "unverified".
export function startApproval(store, { agent_name, operator_contact, scopes, verification = "unverified" }) {
  if (!agent_name || !Array.isArray(scopes) || scopes.length === 0)
    throw new Error("agent_name and non-empty scopes required");
  const id = "apr_" + randomBytes(12).toString("hex");
  store.put(id, {
    kind: "approval", id, agent_name: String(agent_name).slice(0, 80),
    operator_contact: String(operator_contact ?? "").slice(0, 120),
    verification, scopes,
    pairing_code: String(randomInt(0, 1_000_000)).padStart(6, "0"),
    created: Date.now(), status: "pending", user_id: null,
  });
  return store.get(id);
}

// The approval page posts here after the site's OWN auth confirmed the user.
export function approve(store, approval_id, user_id, { grant_days = DEFAULT_GRANT_DAYS } = {}) {
  const a = store.get(approval_id);
  if (!a || a.kind !== "approval" || a.status !== "pending") return null;
  if (Date.now() - a.created > APPROVAL_TTL_MS) { a.status = "expired"; store.put(a.id, a); return null; }
  if (!user_id) throw new Error("approve requires the authenticated user id");
  a.status = "approved";
  a.user_id = user_id;
  a.grant_days = grant_days;
  store.put(a.id, a);
  return a;
}

export function deny(store, approval_id) {
  const a = store.get(approval_id);
  if (a && a.status === "pending") { a.status = "denied"; store.put(a.id, a); }
}

// Agent retries the action with header X-Curlew-Approval: <id>. Single-use:
// the first claim mints the token, later claims fail (a stolen approval id
// is useless once the real agent has claimed).
export function claimApproval(store, approval_id) {
  const a = store.get(approval_id);
  if (!a || a.kind !== "approval" || a.status !== "approved") return null;
  const token = "clw_" + randomBytes(24).toString("hex");
  const grant = {
    kind: "grant", id: "grt_" + randomBytes(12).toString("hex"),
    user_id: a.user_id, agent_name: a.agent_name,
    operator_contact: a.operator_contact, verification: a.verification,
    scopes: a.scopes, token_hash: sha256(token),
    created: Date.now(),
    expires: Date.now() + (a.grant_days ?? DEFAULT_GRANT_DAYS) * 86_400_000,
    last_used: null, revoked: false,
  };
  a.status = "claimed";
  store.put(a.id, a);
  store.put(grant.id, grant);
  return { token, grant };
}

export function verifyToken(store, token) {
  if (typeof token !== "string" || !token.startsWith("clw_")) return null;
  const g = store.findByTokenHash(sha256(token));
  if (!g || g.revoked || Date.now() > g.expires) return null;
  // belt-and-braces: constant-time compare of the recomputed hash
  if (!timingSafeEqual(Buffer.from(g.token_hash), Buffer.from(sha256(token)))) return null;
  g.last_used = Date.now();
  store.put(g.id, g);
  return g;
}

export const checkScope = (grant, scope) => !!grant && !grant.revoked && grant.scopes.includes(scope);

export function revoke(store, grant_id) {
  const g = store.get(grant_id);
  if (g && g.kind === "grant") { g.revoked = true; store.put(g.id, g); }
}

// Minimal in-memory storage: tests and the demo. Real sites: one table.
export function memoryStore() {
  const m = new Map();
  return {
    get: (id) => m.get(id),
    put: (id, r) => m.set(id, r),
    findByTokenHash: (h) => [...m.values()].find((r) => r.kind === "grant" && r.token_hash === h),
    all: () => [...m.values()],
  };
}

// Self-check: node module/core.mjs
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const assert = (c, m) => { if (!c) { console.error("FAIL:", m); process.exit(1); } };
  const s = memoryStore();
  const a = startApproval(s, { agent_name: "TestAgent", operator_contact: "ops@example.com", scopes: ["orders.read"] });
  assert(/^\d{6}$/.test(a.pairing_code), "pairing code is 6 digits");
  assert(claimApproval(s, a.id) === null, "cannot claim before approval");
  assert(approve(s, a.id, "user_1"), "approve works");
  const c = claimApproval(s, a.id);
  assert(c && c.token.startsWith("clw_"), "claim mints token");
  assert(claimApproval(s, a.id) === null, "claim is single-use");
  const g = verifyToken(s, c.token);
  assert(g && g.user_id === "user_1", "token verifies to the approving user");
  assert(checkScope(g, "orders.read") && !checkScope(g, "orders.place"), "scope check");
  assert(verifyToken(s, "clw_wrong") === null, "bad token rejected");
  revoke(s, g.id);
  assert(verifyToken(s, c.token) === null, "revoked token rejected");
  const e = startApproval(s, { agent_name: "X", scopes: ["a"] });
  e.created -= APPROVAL_TTL_MS + 1;
  s.put(e.id, e);
  assert(approve(s, e.id, "u") === null, "expired approval rejected");
  console.log("core.mjs self-check OK");
}
