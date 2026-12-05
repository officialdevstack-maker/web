import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

const MB = 1024 * 1024;
const RULES = {
  audio: {
    max: 20 * MB,
    types: { "audio/mpeg": "mp3", "audio/aac": "aac", "audio/mp4": "m4a", "audio/x-m4a": "m4a" } as Record<string, string>,
    exts: ["mp3", "aac", "m4a"],
    tooBig: "That file is over 20 MB. Choose a smaller audio file.",
    badType: "Choose an MP3 or AAC file.",
  },
  cover: {
    max: 2 * MB,
    types: { "image/jpeg": "jpg", "image/png": "png" } as Record<string, string>,
    exts: ["jpg", "png"],
    tooBig: "That image is over 2 MB. Choose a smaller image.",
    badType: "Choose a JPG or PNG image.",
  },
} as const;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (session?.role !== "admin") return fail("Not found", 404);

  if (process.env.NODE_ENV === "production") {
    return fail("Uploads aren’t connected to storage yet.", 501);
  }

  const kind = request.nextUrl.searchParams.get("kind");
  if (kind !== "audio" && kind !== "cover") return fail("Unknown upload type.", 400);
  const rules = RULES[kind];

  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > rules.max) return fail(rules.tooBig, 413);

  const wanted = (request.nextUrl.searchParams.get("ext") ?? "").toLowerCase().replace("jpeg", "jpg");
  const mime = (request.headers.get("content-type") ?? "").split(";")[0];
  const ext = rules.types[mime] ?? ((rules.exts as readonly string[]).includes(wanted) ? wanted : "");
  if (!ext) return fail(rules.badType, 415);

  const body = Buffer.from(await request.arrayBuffer());
  if (body.length === 0) return fail("That file is empty. Choose another file.", 400);
  if (body.length > rules.max) return fail(rules.tooBig, 413);

  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const name = `${crypto.randomUUID()}.${ext}`;
  await writeFile(path.join(dir, name), body);

  return NextResponse.json({ url: `/uploads/${name}` });
}
