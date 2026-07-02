import { NextRequest, NextResponse } from "next/server";
import { verifyToken, AUTH_COOKIE_NAME } from "./lib/auth";

const ADMIN_ONLY_PATHS = ["/employees", "/reports"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isPublic = pathname === "/login" || pathname.startsWith("/api/auth/login");
  const token = req.cookies.get(AUTH_COOKIE_NAME)?.value;
  const user = token ? verifyToken(token) : null;

  // Halaman login: jika sudah login, lempar ke dashboard
  if (pathname === "/login" && user) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (isPublic) return NextResponse.next();

  // Semua halaman lain (selain root & login) butuh login
  if (!user && pathname !== "/") {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Proteksi halaman khusus admin
  if (user && user.role !== "ADMIN" && ADMIN_ONLY_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/attendance/:path*",
    "/employees/:path*",
    "/reports/:path*",
    "/leave/:path*",
    "/login",
  ],
};
