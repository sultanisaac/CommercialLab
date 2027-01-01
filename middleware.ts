import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { DEFAULT_LOCALE, LANG_COOKIE, isLocale } from "@/lib/i18n";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/sessionToken";

function detectPreferredLocale(request: NextRequest): "id" | "en" {
  const cookieLang = request.cookies.get(LANG_COOKIE)?.value;
  if (isLocale(cookieLang)) return cookieLang;

  const acceptLanguage = request.headers.get("accept-language") || "";
  const lower = acceptLanguage.toLowerCase();
  if (lower.startsWith("en") || (lower.includes("en") && !lower.includes("id"))) {
    return "en";
  }
  return DEFAULT_LOCALE;
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Skip Next internals, API routes, static files, robots and sitemap
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/audio") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/favicon.ico" ||
    /\.[a-zA-Z0-9]+$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  const segments = pathname.split("/").filter(Boolean);
  const firstSegment = segments[0];

  // Redirect missing locale prefix to preferred locale
  if (!isLocale(firstSegment)) {
    const preferred = detectPreferredLocale(request);
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = pathname === "/" ? `/${preferred}` : `/${preferred}${pathname}`;
    const response = NextResponse.redirect(targetUrl);
    response.cookies.set(LANG_COOKIE, preferred, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  const lang = firstSegment;
  const portalSegment = segments[1];

  // Portal route protection
  if (portalSegment === "client" || portalSegment === "staff" || portalSegment === "admin") {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = await verifySessionToken(token);

    if (!session) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = `/${lang}/login`;
      loginUrl.search = `?next=${encodeURIComponent(`${pathname}${search}`)}`;
      return NextResponse.redirect(loginUrl);
    }

    const allowed =
      (portalSegment === "client" && (session.role === "client" || session.role === "admin")) ||
      (portalSegment === "staff" && (session.role === "staff" || session.role === "admin")) ||
      (portalSegment === "admin" && session.role === "admin");

    if (!allowed) {
      const forbiddenUrl = request.nextUrl.clone();
      forbiddenUrl.pathname = `/${lang}/noAccess`;
      forbiddenUrl.search = `?required=${portalSegment}`;
      return NextResponse.redirect(forbiddenUrl);
    }
  }

  const response = NextResponse.next();
  if (request.cookies.get(LANG_COOKIE)?.value !== lang) {
    response.cookies.set(LANG_COOKIE, lang, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

