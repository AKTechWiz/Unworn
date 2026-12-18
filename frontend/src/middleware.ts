import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = ["/onboarding", "/me/wants", "/settings"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isExactMe = pathname === "/me";
  const isProtectedPrefix = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isExactMe && !isProtectedPrefix) {
    return NextResponse.next();
  }

  const hasAccess = Boolean(request.cookies.get("access_token")?.value);
  const hasRefresh = Boolean(request.cookies.get("refresh_token")?.value);

  if (!hasAccess && !hasRefresh) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/onboarding", "/me", "/me/wants", "/settings"],
};
