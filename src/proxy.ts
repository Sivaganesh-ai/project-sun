import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";

const protectedRoutes = [
  "/dashboard",
  "/projects",
  "/tasks",
  "/team",
  "/settings",
];

const authRoutes = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
];

function isRouteMatch(pathname: string, routes: string[]) {
  return routes.some(
    (route) =>
      pathname === route || pathname.startsWith(`${route}/`)
  );
}

async function isValidAuthToken(token: string) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return false;
  }

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    return (
      typeof payload.userId === "string" &&
      typeof payload.email === "string" &&
      (payload.role === "admin" || payload.role === "member")
    );
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isProtectedRoute = isRouteMatch(
    pathname,
    protectedRoutes
  );
  const isAuthRoute = isRouteMatch(pathname, authRoutes);

  if (!isProtectedRoute && !isAuthRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const isAuthenticated = token
    ? await isValidAuthToken(token)
    : false;

  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(
      "callbackUrl",
      `${pathname}${search}`
    );

    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete(AUTH_COOKIE_NAME);

    return response;
  }

  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(
      new URL("/dashboard", request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/projects/:path*",
    "/tasks/:path*",
    "/team/:path*",
    "/settings/:path*",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
  ],
};
