import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/lib/app-input";
import { userClient } from "@/lib/supabase-server";

// The emailed sign-in link lands here with a one-time code. Swapping it for a
// session sets the auth cookies; then the person continues where they meant to go.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const next = safeNext(request.nextUrl.searchParams.get("next"));

  if (code) {
    const db = await userClient();
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, request.url));
    console.error("code exchange failed", error.code);
  }
  return NextResponse.redirect(new URL("/signin?error=link", request.url));
}
