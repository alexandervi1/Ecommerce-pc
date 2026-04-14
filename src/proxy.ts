import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Mapa en memoria para Rate Limiting
const rateLimitMap = new Map<string, { count: number; timestamp: number }>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minuto
const MAX_REQUESTS_PER_MINUTE = 1000; // Incrementado para evitar falsos positivos en dashboards

export function proxy(request: NextRequest) {
  const ip = getClientIP(request);
  const path = request.nextUrl.pathname;

  // --- Rate Limiting Logic ---
  const now = Date.now();
  const rateLimitInfo = rateLimitMap.get(ip);

  if (rateLimitInfo) {
    if (now - rateLimitInfo.timestamp < RATE_LIMIT_WINDOW) {
      rateLimitInfo.count++;
      if (rateLimitInfo.count > MAX_REQUESTS_PER_MINUTE) {
        return new NextResponse(JSON.stringify({ error: "Too Many Requests - Try again in a minute" }), { 
          status: 429, 
          headers: { "Content-Type": "application/json" } 
        });
      }
    } else {
      rateLimitMap.set(ip, { count: 1, timestamp: now });
    }
  } else {
    rateLimitMap.set(ip, { count: 1, timestamp: now });
  }

  // --- Protección de Rutas y Sesión ---
  const protectedPaths = ["/admin", "/account", "/checkout", "/auditor"];
  const isProtectedPath = protectedPaths.some((p) => path.startsWith(p));
  
  if (isProtectedPath) {
    // Soporte para cookies de Auth.js v5 (authjs.session-token) y NextAuth v4 (next-auth.session-token)
    const sessionToken = 
      request.cookies.get("authjs.session-token") || 
      request.cookies.get("__Secure-authjs.session-token") ||
      request.cookies.get("next-auth.session-token") || 
      request.cookies.get("__Secure-next-auth.session-token");

    // Si NO hay token y NO es una petición de API, redirigir a login
    if (!sessionToken && !path.startsWith("/api")) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", path);
      return NextResponse.redirect(loginUrl);
    }
  }

  const response = NextResponse.next();
  
  // Headers informativos
  response.headers.set("x-request-id", crypto.randomUUID());
  response.headers.set("x-rate-limit-remaining", (MAX_REQUESTS_PER_MINUTE - (rateLimitMap.get(ip)?.count || 0)).toString());

  return response;
}

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  
  const realIP = request.headers.get("x-real-ip");
  if (realIP) return realIP;
  
  return "127.0.0.1";
}

// Configuración del Matcher oficial de Next.js
export const config = {
  matcher: [
    "/admin/:path*",
    "/account/:path*",
    "/checkout/:path*",
    "/api/admin/:path*",
    "/auditor/:path*",
  ],
};
