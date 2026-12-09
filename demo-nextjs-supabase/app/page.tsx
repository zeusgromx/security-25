"use client";
// ⚠️ INTENTIONALLY VULNERABLE DEMO — DO NOT DEPLOY.
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { deleteNote } from "./actions";

type Note = { id: number; user_id: string; title: string; content: string };

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    // "Only my notes" is filtered in the browser. The query returns everyone's notes
    // (RLS is off on this table), and anyone can change the filter in devtools.
    const me = localStorage.getItem("user_id");
    supabase.from("notes").select("*").then(({ data }) => setNotes((data || []).filter((n) => n.user_id === me)));
  }, []);

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    // Any type, any size, client-chosen name, public bucket.
    const { error } = await supabase.storage.from("attachments").upload(file.name, file, { upsert: true });
    setStatus(error ? error.message : `Uploaded ${file.name}`);
  }

  return (
    <main>
      <h1>My notes</h1>
      <ul>
        {notes.map((n) => (
          <li key={n.id}>
            <a href={`/notes/${n.id}`}>{n.title}</a>{" "}
            <button onClick={() => deleteNote(n.id)}>Delete</button>
          </li>
        ))}
      </ul>
      <input type="file" onChange={upload} /> <span>{status}</span>
    </main>
  );
}
