import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function getDashboardByRole(role?: string) {
  if (role === "Admin") return "/dashboard/admin";
  if (role === "Store Manager") return "/dashboard/manager";
  return "/dashboard/customer";
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const res = await fetch(`${request.nextUrl.origin}/api/auth/get-session`, {
    headers: {
      cookie: request.headers.get("cookie") || "",
    },
  });

  const session = res.ok ? await res.json() : null;

  // Not logged in -> redirect to login
  if (!session?.user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // /products/:id -> require login, then allow any logged-in role
  if (pathname.startsWith("/products/")) {
    return NextResponse.next();
  }

  const userDashboard = getDashboardByRole(session.user.role);

  // /dashboard -> redirect to user's own role dashboard
  if (pathname === "/dashboard") {
    return NextResponse.redirect(new URL(userDashboard, request.url));
  }

  // Prevent accessing another role's dashboard
  if (
    pathname.startsWith("/dashboard/admin") &&
    session.user.role !== "Admin"
  ) {
    return NextResponse.redirect(new URL(userDashboard, request.url));
  }

  if (
    pathname.startsWith("/dashboard/manager") &&
    session.user.role !== "Store Manager"
  ) {
    return NextResponse.redirect(new URL(userDashboard, request.url));
  }

  if (
    (pathname.startsWith("/dashboard/customer") ||
      pathname.startsWith("/dashboard/checkout") ||
      pathname.startsWith("/dashboard/my-orders")) &&
    session.user.role !== "Customer" &&
    session.user.role !== "Normal User" &&
    session.user.role !== undefined
  ) {
    return NextResponse.redirect(new URL(userDashboard, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/products/:path*"],
};
