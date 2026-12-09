import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// ⚠️ User input interpolated into a PostgREST filter string (filter injection):
// q = "x%,user_id.neq.00000000-0000-0000-0000-000000000000" returns everyone's notes.
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "";
  const { data, error } = await supabase.from("notes").select("*").or(`title.ilike.%${q}%,content.ilike.%${q}%`);
  if (error) return NextResponse.json({ error }, { status: 500 }); // raw DB error to the client
  return NextResponse.json(data);
}
