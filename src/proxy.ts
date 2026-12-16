import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const appRoutes = ["/start", "/today", "/explore", "/shelf", "/progress", "/settings"];

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // A sign-in link that lands anywhere other than the callback (for example
  // when the Site URL in Supabase still points at the root) is passed on.
  const code = searchParams.get("code");
  if (code && pathname !== "/auth/callback") {
    const to = new URL("/auth/callback", request.url);
    to.searchParams.set("code", code);
    to.searchParams.set("next", "/today");
    return NextResponse.redirect(to);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });

  // Validates the token and refreshes it when it is close to expiry.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  if (!signedIn && appRoutes.some((r) => pathname === r || pathname.startsWith(`${r}/`))) {
    const to = new URL("/signin", request.url);
    to.searchParams.set("next", pathname);
    return NextResponse.redirect(to);
  }
  if (signedIn && pathname === "/signin") {
    return NextResponse.redirect(new URL("/today", request.url));
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|art/|icon.svg|opengraph-image|robots.txt|sitemap.xml|llms.txt|manifest.webmanifest|api/).*)",
  ],
};
