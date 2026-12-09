import { supabase } from "@/lib/supabase";

// ⚠️ No auth or ownership check (IDOR) and note content rendered as raw HTML (stored XSS).
export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data: note } = await supabase.from("notes").select("*").eq("id", id).single();
  if (!note) return <p>Not found</p>;
  return (
    <article>
      <h1>{note.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: note.content }} />
    </article>
  );
}
