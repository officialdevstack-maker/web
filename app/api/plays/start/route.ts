import { NextResponse, type NextRequest } from "next/server";
import { issuePlayToken } from "@/lib/plays";
import { sameOrigin } from "@/lib/same-origin";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return new Response("Forbidden", { status: 403 });
  const body = await request.json().catch(() => null);
  const trackId = typeof body?.trackId === "string" ? body.trackId.slice(0, 64) : "";
  if (!trackId) return NextResponse.json({ error: "Missing track." }, { status: 400 });
  return NextResponse.json({ token: issuePlayToken(trackId) });
}
