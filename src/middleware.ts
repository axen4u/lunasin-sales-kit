import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isLoginPage = path === "/login";
  const isDashboard = path.startsWith("/dashboard") || path === "/";

  const adminPassword = process.env.ADMIN_PASSWORD || "lunas123";
  const cookie = request.cookies.get("hl_session");
  const isAuthenticated = cookie && cookie.value === adminPassword;

  if (isDashboard) {
    if (!isAuthenticated) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    // Redirect / to /dashboard
    if (path === "/") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  if (isLoginPage && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/dashboard/:path*"],
};
