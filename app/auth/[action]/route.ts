import { NextResponse, type NextRequest } from "next/server";
import { spurs } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const isCallback = request.nextUrl.pathname === "/auth/callback";
  const appUrl = process.env.APP_URL;
  if (!appUrl) throw new Error("APP_URL is not configured.");

  try {
    const response = await spurs.GET(request);
    if (isCallback && response.status >= 400) {
      return NextResponse.redirect(
        new URL("/signed-out?error=signin", appUrl),
      );
    }
    return response;
  } catch (error) {
    if (!isCallback) throw error;
    console.error(
      "Spur Accounts callback failed.",
      error instanceof Error ? error.name : "Unknown error",
    );
    return NextResponse.redirect(
      new URL("/signed-out?error=signin", appUrl),
    );
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) {
    return new Response("Forbidden", { status: 403 });
  }

  const logoutUrl = new URL(
    spurs.signOutUrl({ everywhere: true }),
    request.url,
  );
  return spurs.GET(new Request(logoutUrl, { headers: request.headers }));
}
