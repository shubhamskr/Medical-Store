import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { SESSION_COOKIE, WORKER_REG_COOKIE } from "@/lib/auth";

const secretKey = process.env.AUTH_SECRET || "dev-secret-change-in-production";
const encodedKey = new TextEncoder().encode(secretKey);

type UserRole = "CUSTOMER" | "WORKER" | "ADMIN";

const protectedRoutes: Record<string, UserRole[]> = {
  "/register/customer": ["CUSTOMER"],
  "/register/worker": ["WORKER"],
  "/customer": ["CUSTOMER"],
  "/worker": ["WORKER"],
  "/admin": ["ADMIN"],
};

const routePrefixes = Object.keys(protectedRoutes).sort((a, b) => b.length - a.length);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/register/customer")) {
    const regToken = request.cookies.get("nestro_reg_token")?.value;
    if (!regToken) {
      return NextResponse.redirect(new URL("/login/customer?mode=register", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/register/worker")) {
    const regToken = request.cookies.get(WORKER_REG_COOKIE)?.value;
    if (!regToken) {
      return NextResponse.redirect(new URL("/login/worker?mode=register", request.url));
    }
    return NextResponse.next();
  }

  const matchedPrefix = routePrefixes.find((prefix) => pathname.startsWith(prefix));

  if (!matchedPrefix) {
    return NextResponse.next();
  }

  const session = request.cookies.get(SESSION_COOKIE)?.value;
  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const { payload } = await jwtVerify(session, encodedKey);
    const role = payload.role as UserRole;
    const allowedRoles = protectedRoutes[matchedPrefix];

    if (!allowedRoles.includes(role)) {
      const home =
        role === "ADMIN"
          ? "/admin/dashboard"
          : role === "WORKER"
            ? "/worker/home"
            : "/customer/home";
      return NextResponse.redirect(new URL(home, request.url));
    }
  } catch {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/customer/:path*", "/worker/:path*", "/admin/:path*", "/register/customer", "/register/worker"],
};
