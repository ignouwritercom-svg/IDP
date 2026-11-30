import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { canonicalRedirectTarget } from "@/lib/canonicalRedirect";

const isProtectedRoute = createRouteMatcher([
  "/admin(.*)",
  "/partner(.*)",
  "/dashboard(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  const canonical = canonicalRedirectTarget(req);
  if (canonical) return NextResponse.redirect(canonical, 301);
  const { pathname } = req.nextUrl;

  if (
    pathname === "/ADMIN" ||
    pathname.startsWith("/ADMIN/") ||
    pathname === "/Admin" ||
    pathname.startsWith("/Admin/")
  ) {
    const newPath = pathname.replace(/^\/(ADMIN|Admin)/, "/admin");
    const url = req.nextUrl.clone();
    url.pathname = newPath;
    return NextResponse.redirect(url, 308);
  }

  if (isProtectedRoute(req) && process.env.NODE_ENV !== "development") {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|api/files/|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api(?!/files/)|trpc)(.*)",
  ],
};
