# Agent actions for watch-demo

This site supports direct actions by AI agents over plain HTTP on this host.
Only the actions listed here are supported for agents; the interactive
pages are built for human browsers.


## list_notes

List the notes displayed by the site, including each note's ID, title, and body.

- `GET /api/notes`
- Login: not required
- Returns: A notes array whose entries contain the note ID, title, and body.
- Error `NETWORK_ERROR`: The request could not reach the notes service. → Retry after checking connectivity.
- Use when: Use when the user wants to read the notes currently displayed by the site.

Example:

    GET /api/notes

## list_pinned_notes

List the note IDs pinned in this browser's local preference state.

- `GET /api/pins`
- Login: not required
- Returns: A pinned note ID array equivalent to the JSON array stored under the browser localStorage key pinned.
- Error `INVALID_PIN_STATE`: The stored pin preference is not a valid JSON note ID array. → Review or clear the malformed pin preference.
- Use when: Use when the user wants to know which notes are currently pinned.

Example:

    GET /api/pins

## pin_note

Pin a note in this browser's local preference state.

- `POST /api/pins/{note_id}`
- Login: not required
- This is a reversible write.
- Parameters:
  - `note_id` (path, string, required) — The ID of the note to pin.
- Returns: The updated pinned note ID array after the specified note is pinned.
- Error `NOTE_NOT_FOUND`: No displayed note has the supplied ID. → List notes and choose a current note ID.
- Use when: Use when the user wants a displayed note marked as pinned.

## unpin_note

Remove a note from this browser's local pinned preference state.

- `DELETE /api/pins/{note_id}`
- Login: not required
- This is a reversible write.
- Parameters:
  - `note_id` (path, string, required) — The ID of the note to unpin.
- Returns: The updated pinned note ID array after the specified note is unpinned.
- Error `NOTE_NOT_FOUND`: No displayed note has the supplied ID. → List notes and choose a current note ID.
- Use when: Use when the user wants a pinned note no longer marked as pinned.
