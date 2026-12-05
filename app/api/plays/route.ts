import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { recordPlay } from "@/lib/plays";
import { sameOrigin } from "@/lib/same-origin";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return new Response("Forbidden", { status: 403 });
  const body = await request.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token : "";
  const listenedSec = Number(body?.listenedSec);
  if (!token || !Number.isFinite(listenedSec)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const session = await getSession();
  const res = await recordPlay(token, listenedSec, session?.id ?? null);
  if (!res.ok) return NextResponse.json({ error: res.error }, { status: res.status });
  return NextResponse.json({ ok: true });
}
