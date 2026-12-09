import { createClient } from "@supabase/supabase-js";

// ⚠️ The service-role key bypasses Row Level Security. With the NEXT_PUBLIC_ prefix it is
// bundled into the browser JavaScript, so every visitor can read and write every table.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321",
  process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "demo-key",
);
