import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { getLikedIds, setLiked } from "@/lib/data/likes";
import { sameOrigin } from "@/lib/same-origin";

const noStore = { "Cache-Control": "no-store" };

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ signedIn: false, ids: [] }, { headers: noStore });
  }
  return NextResponse.json(
    { signedIn: true, ids: await getLikedIds(session.id) },
    { headers: noStore },
  );
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return new Response("Forbidden", { status: 403 });

  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Sign in to save songs." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const trackId =
    typeof body?.trackId === "string" ? body.trackId.slice(0, 64) : "";
  if (!trackId || typeof body?.liked !== "boolean") {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const ok = await setLiked(session.id, trackId, body.liked);
  if (!ok) {
    return NextResponse.json({ error: "Track not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
