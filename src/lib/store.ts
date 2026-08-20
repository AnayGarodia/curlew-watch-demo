// Tiny in-memory notes store (demo only). Both the API routes and the page
// read/write through here.
export type Note = { id: string; title: string; body: string };

const notes: Note[] = [
  { id: "n1", title: "Welcome", body: "This is a demo notes app." },
  { id: "n2", title: "Groceries", body: "Milk, eggs, bread." },
];

// list all notes
export function listNotes(): Note[] {
  return notes;
}

export function addNote(title: string, body: string): Note {
  const note = { id: "n" + (notes.length + 1), title, body };
  notes.push(note);
  return note;
}

export function deleteNote(id: string): boolean {
  const i = notes.findIndex((n) => n.id === id);
  if (i === -1) return false;
  notes.splice(i, 1);
  return true;
}

export function getNote(id: string): Note | undefined {
  return notes.find((n) => n.id === id);
}

export function updateNote(id: string, fields: { title?: string; body?: string }): Note | undefined {
  const note = notes.find((n) => n.id === id);
  if (!note) return undefined;
  if (fields.title !== undefined) note.title = fields.title;
  if (fields.body !== undefined) note.body = fields.body;
  return note;
}
