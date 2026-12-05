import { NextResponse, type NextRequest } from "next/server";
import { searchArtists, searchTracks } from "@/lib/data";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);

  const [tracks, artists] = await Promise.all([
    searchTracks(q),
    searchArtists(q),
  ]);

  return NextResponse.json({ tracks: tracks.slice(0, 30), artists });
}
