import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_COOKIE_NAME = "ms_session";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = Boolean(request.cookies.get(SESSION_COOKIE_NAME)?.value);

  // Public auth page inside /admin
  if (pathname === "/admin/login") {
    return NextResponse.next();
  }

  // Fast optimistic gate; full DB session + role + permission checks happen in layouts & APIs
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/staff") ||
    pathname.startsWith("/dashboard")
  ) {
    if (!hasSessionCookie) {
      const loginUrl = new URL(
        pathname.startsWith("/admin") ? "/admin/login" : "/login",
        request.url
      );
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/staff/:path*", "/dashboard/:path*"],
};
