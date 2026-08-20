# Curlew wiring report

## Changed files

- `src/app/agents.md/route.ts` — proxies the live Curlew action document with a 60-second cache and committed-snapshot fallback.
- `src/app/agents/[...path]/route.ts` — proxies safe single-name `/agents/<name>.md` detail documents with committed-file fallback.
- `src/components/AgentNote.tsx` — renders the discovery note only for non-human user agents.
- `src/app/layout.tsx` — installs the agent note once for every page.
- `src/app/robots.txt/route.ts` — publishes the `/agents.md` discovery pointer; there were no existing robot rules to merge.
- `src/lib/pins.ts` — provides anonymous, browser-owned pin persistence in an HTTP-only cookie.
- `src/app/api/pins/route.ts` — implements `list_pinned_notes` against the shared cookie state.
- `src/app/api/pins/[note_id]/route.ts` — implements idempotent `pin_note` and `unpin_note`, validating IDs against the app's note store.
- `src/app/page.tsx` — migrates legacy `localStorage` pins once and keeps the existing optimistic UI synchronized with the server-backed pin state.
- `src/app/api/notes/[id]/route.ts` — updates existing route parameter types for Next.js 15 build compatibility without changing behavior.
- `tsconfig.json` — adds strict app typechecking and excludes reference templates from compiled roots.
- `next-env.d.ts` — adds Next.js TypeScript declarations.
- `package.json` / `package-lock.json` — add the TypeScript and React/Node typechecking dependencies.
- `.gitignore` — ignores dependency, build, and incremental compiler artifacts.

## Verified

- `npx tsc --noEmit` — passed with no output.
- `npm run build` — passed; Next.js compiled, typechecked, and generated all eight routes successfully.
- Production-server smoke tests — `/agents.md` returned `200` as `text/markdown`; `/robots.txt` contained `Agent-Actions: /agents.md`.
- Pin parity smoke tests — the same anonymous cookie observed `[]`, then `["n1"]` after POST, and `[]` after DELETE; an unknown note returned `404` with `NOTE_NOT_FOUND`.

## Step status

- Discovery signposts: implemented. The app had no existing robots handling and no bot-block or “requires JavaScript” error path.
- Parity endpoints: all three actions marked `needs_endpoint` are implemented using shared browser-owned persistence.
- Sign-in flow: not needed; no action in `curlew/actions.json` has `authentication.required: true`.

## REVIEW-WIRING

None. The action catalog's browser-local ownership question was resolved with an anonymous cookie scoped to the same browser session context; callers must retain that cookie to act on the same pin state.
