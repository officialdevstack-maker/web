import { NextResponse, type NextRequest } from "next/server";
import {
  authCookieNames,
  authCookieTtl,
  beginSignIn,
  cookieOptions,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { url, cookie } = await beginSignIn(
    request.nextUrl.searchParams.get("returnTo"),
  );
  const response = NextResponse.redirect(url);
  response.cookies.set(
    authCookieNames.oidc,
    cookie,
    cookieOptions(authCookieTtl.oidc),
  );
  return response;
}
