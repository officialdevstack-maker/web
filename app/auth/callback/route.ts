import { NextResponse, type NextRequest } from "next/server";
import {
  authCookieNames,
  authCookieTtl,
  cookieOptions,
  finishSignIn,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const oidcCookie = request.cookies.get(authCookieNames.oidc)?.value;
  const appUrl = process.env.APP_URL;

  try {
    if (!appUrl) throw new Error("APP_URL is not configured.");
    const { cookie, returnTo } = await finishSignIn(request.url, oidcCookie);
    const response = NextResponse.redirect(new URL(returnTo, appUrl));
    response.cookies.set(
      authCookieNames.session,
      cookie,
      cookieOptions(authCookieTtl.session),
    );
    response.cookies.set(authCookieNames.oidc, "", cookieOptions(0));
    return response;
  } catch {
    console.error("Spur SSO callback failed.");
    const destination = new URL("/signed-out?error=signin", appUrl ?? request.url);
    const response = NextResponse.redirect(destination);
    response.cookies.set(authCookieNames.oidc, "", cookieOptions(0));
    return response;
  }
}
