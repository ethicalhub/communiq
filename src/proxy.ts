import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

const protectedPaths = [
  "/home",
  "/events",
  "/communities",
  "/people",
  "/resources",
  "/notifications",
  "/settings",
  "/organizer",
  "/speaker",
  "/attendee",
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const sessionCookie = getSessionCookie(request);
  const isAuthenticated = !!sessionCookie;

  const isProtected = protectedPaths.some((p) => pathname.startsWith(p));

  // Only gate protected routes — never redirect away from auth pages here.
  // Auth pages handle the "already signed in" case server-side in the page
  // component to avoid redirect loops caused by in-flight better-auth cookies.
  if (isProtected && !isAuthenticated) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/sign-in";
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/auth|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
