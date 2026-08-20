# Curlew Next.js wiring templates

These files are copied into a customer's Next.js repo by `curlew wire` and
adapted there (imports, session lookup, storage adapter, and page styling
from the site's own components). The security logic itself stays in
`curlew/module/core.mjs`, vendored unmodified — wiring adapts presentation
and plumbing, never the logic.

Status: written, not yet exercised against a real Next.js app. The first
customer repo (the sample site) is the integration test.

| File | Becomes |
| --- | --- |
| `middleware-helper.ts` | `lib/curlew.ts` — requireAgentGrant() used by protected action routes |
| `approve-page.tsx` | `app/agent/approve/[id]/page.tsx` — approval screen, restyled with the site's components |
| `approve-action.ts` | server action backing the approval form |
| `grants-store.ts` | storage adapter over the site's existing database (one table) |
| `connected-agents-page.tsx` | account-settings section listing grants with revoke buttons |
| `agents-route.ts` | `app/agents.md/route.ts` — serves the action doc from the site's own domain |
| `migration.sql` | one table: curlew_records (id, kind, user_id, json, token_hash, revoked, expires) |
