"use server";
import { supabase } from "@/lib/supabase";

// ⚠️ Server actions are public POST endpoints. No session, no ownership check:
// anyone can delete any note by calling this action with an id.
export async function deleteNote(id: number) {
  await supabase.from("notes").delete().eq("id", id);
}
