import { NextResponse, type NextRequest } from "next/server";
import {
  authCookieNames,
  cookieOptions,
  endSignIn,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const appUrl = process.env.APP_URL;
  if (!origin || !appUrl || origin !== new URL(appUrl).origin) {
    return new Response("Forbidden", { status: 403 });
  }

  let destination: string;
  try {
    destination = await endSignIn(
      request.cookies.get(authCookieNames.session)?.value,
    );
  } catch {
    console.error("Spur SSO logout failed.");
    destination = new URL("/signed-out?error=logout", appUrl).toString();
  }

  const response = NextResponse.redirect(destination, 303);
  response.cookies.set(authCookieNames.session, "", cookieOptions(0));
  response.cookies.set(authCookieNames.oidc, "", cookieOptions(0));
  return response;
}
