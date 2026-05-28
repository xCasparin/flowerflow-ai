/**
 * Next.js 16 Proxy (formerly "middleware").
 *
 * In Next.js 16, middleware.ts was renamed to proxy.ts and the export
 * must be named `proxy` (or default). The Clerk integration is identical
 * to the old middleware — only the filename and export name differ.
 *
 * What this does:
 *   – Protects /dashboard/* — unauthenticated visitors are redirected to
 *     /sign-in with a returnUrl so they land back after login.
 *   – Protects /sign-in and /sign-up — authenticated visitors are
 *     redirected away to /dashboard.
 *   – All other routes (landing page, /api/v1/*, health) pass through.
 *
 * Clerk docs: https://clerk.com/docs/quickstarts/nextjs
 */
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)"]);
const isAuthRoute = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)"]);

export const proxy = clerkMiddleware(async (auth, req) => {
  const { userId } = await auth();

  // Redirect authenticated users away from sign-in/up back to dashboard.
  if (isAuthRoute(req) && userId) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // Protect dashboard routes — redirect to sign-in with return URL.
  if (isProtectedRoute(req) && !userId) {
    const signInUrl = new URL("/sign-in", req.url);
    signInUrl.searchParams.set("redirect_url", req.url);
    return NextResponse.redirect(signInUrl);
  }
});

export const config = {
  matcher: [
    // Run on all routes EXCEPT Next.js internals and static files.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes.
    "/(api|trpc)(.*)",
  ],
};
