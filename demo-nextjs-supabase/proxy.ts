import { NextRequest, NextResponse } from "next/server";

// ⚠️ Authorization based on a cookie anyone can set. Also, this is the ONLY check:
// the admin API and server actions do not verify the user again.
export function proxy(req: NextRequest) {
  if (req.cookies.get("role")?.value !== "admin") {
    return NextResponse.redirect(new URL("/", req.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
