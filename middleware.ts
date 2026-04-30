// ←←← ADD THIS LINE FIRST ←←←
export const runtime = 'nodejs';

import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  try {
    // Normalize path by removing trailing slash (except for root "/")
    const rawPath = request.nextUrl.pathname
    const path = rawPath.length > 1 && rawPath.endsWith("/") 
      ? rawPath.slice(0, -1) 
      : rawPath

    const isPublicPath = path === "/" || path === "/login"
    const token = request.cookies.get("token")?.value || ""

    // If user is on public path and already logged in → dashboard
    if (isPublicPath && token) {
      return NextResponse.redirect(new URL("/dashboard", request.url))
    }

    // If user is on protected route without token → login
    if (!isPublicPath && !token) {
      return NextResponse.redirect(new URL("/login", request.url))
    }

    return NextResponse.next()
  } catch (error) {
    console.error("Middleware error:", error)
    return NextResponse.next()
  }
}

export const config = {
  matcher: ["/", "/login", "/login/", "/dashboard", "/dashboard/:path*"]
}