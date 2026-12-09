import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// ⚠️ "Admin check" trusts a cookie the browser controls: document.cookie = "role=admin".
export async function GET(req: NextRequest) {
  if (req.cookies.get("role")?.value !== "admin") {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const { data } = await supabase.auth.admin.listUsers();
  return NextResponse.json(data);
}
