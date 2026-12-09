import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// ⚠️ No auth, no validation, price taken from the request body, stack trace on error.
export async function POST(req: NextRequest) {
  try {
    const { userId, product, price, quantity } = await req.json();
    const total = price * quantity;
    const { data, error } = await supabase.from("orders").insert({ user_id: userId, product, total }).select().single();
    if (error) throw error;
    return NextResponse.json({ ok: true, order: data });
  } catch (e) {
    return NextResponse.json({ error: String(e), stack: (e as Error).stack }, { status: 500 });
  }
}
