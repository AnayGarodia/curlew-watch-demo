"use client";
import { useEffect, useState } from "react";

type Note = { id: string; title: string; body: string };

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [pinned, setPinned] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/notes").then((r) => r.json()).then((d) => setNotes(d.notes ?? []));
    setPinned(JSON.parse(localStorage.getItem("pinned") ?? "[]"));
  }, []);

  // Pinning is client-only today: it lives in localStorage, there is no server
  // route for it. (Curlew should mark this action needs_endpoint.)
  function pin(id: string) {
    const next = pinned.includes(id) ? pinned.filter((p) => p !== id) : [...pinned, id];
    setPinned(next);
    localStorage.setItem("pinned", JSON.stringify(next));
  }

  return (
    <main>
      <h1>Notes</h1>
      <ul>
        {notes.map((n) => (
          <li key={n.id}>
            <b>{n.title}</b>: {n.body}
            <button onClick={() => pin(n.id)}>{pinned.includes(n.id) ? "Unpin" : "Pin"}</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
