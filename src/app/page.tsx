"use client";
import { useEffect, useState } from "react";

type Note = { id: string; title: string; body: string };

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [pinned, setPinned] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/notes").then((r) => r.json()).then((d) => setNotes(d.notes ?? []));
    async function loadPins() {
      const legacy = JSON.parse(localStorage.getItem("pinned") ?? "[]") as string[];
      let current: string[];
      if (!localStorage.getItem("pinned-server-migrated") && legacy.length) {
        current = [];
        for (const id of legacy) {
          const response = await fetch(`/api/pins/${encodeURIComponent(id)}`, { method: "POST" });
          if (response.ok) current = (await response.json()).pinned ?? current;
        }
        localStorage.setItem("pinned-server-migrated", "1");
      } else {
        const response = await fetch("/api/pins");
        current = response.ok ? (await response.json()).pinned ?? [] : legacy;
      }
      setPinned(current);
      localStorage.setItem("pinned", JSON.stringify(current));
    }
    void loadPins();
  }, []);

  // Update immediately for the existing UI behavior, then reconcile with the
  // browser-owned server state shared with the agent endpoints.
  async function pin(id: string) {
    const next = pinned.includes(id) ? pinned.filter((p) => p !== id) : [...pinned, id];
    setPinned(next);
    localStorage.setItem("pinned", JSON.stringify(next));
    const response = await fetch(`/api/pins/${encodeURIComponent(id)}`, {
      method: pinned.includes(id) ? "DELETE" : "POST",
    });
    if (response.ok) {
      const saved = (await response.json()).pinned ?? [];
      setPinned(saved);
      localStorage.setItem("pinned", JSON.stringify(saved));
    }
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
