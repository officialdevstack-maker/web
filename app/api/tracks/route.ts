import { NextResponse, type NextRequest } from "next/server";
import { getTracksByIds } from "@/lib/data";

export async function GET(request: NextRequest) {
  const ids = (request.nextUrl.searchParams.get("ids") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter((id) => /^[\w-]{1,64}$/.test(id))
    .slice(0, 100);

  const tracks = await getTracksByIds(ids);
  return NextResponse.json(
    { tracks },
    { headers: { "Cache-Control": "no-store" } },
  );
}
