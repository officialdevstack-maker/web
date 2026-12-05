import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { signUpload } from "@/lib/storage";
import { publicUrl } from "@/lib/storage-url";

const MB = 1024 * 1024;
const RULES = {
  audio: {
    max: 20 * MB,
    types: {
      "audio/mpeg": "mp3",
      "audio/aac": "aac",
      "audio/mp4": "m4a",
      "audio/x-m4a": "m4a",
    },
    exts: ["mp3", "aac", "m4a"],
    tooBig: "That file is over 20 MB. Choose a smaller audio file.",
    badType: "Choose an MP3 or AAC file.",
  },
  cover: {
    max: 2 * MB,
    types: {
      "image/jpeg": "jpg",
      "image/png": "png",
    },
    exts: ["jpg", "png"],
    tooBig: "That image is over 2 MB. Choose a smaller image.",
    badType: "Choose a JPG or PNG image.",
  },
} as const;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (session?.role !== "admin") return fail("Not found", 404);

  if (!process.env.B2_PUBLIC_BASE_URL) {
    return fail("B2_PUBLIC_BASE_URL is not configured.", 503);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid upload request.", 400);
  }

  if (!isRecord(body) || (body.kind !== "audio" && body.kind !== "cover")) {
    return fail("Unknown upload type.", 400);
  }

  const kind = body.kind;
  const rules = RULES[kind];
  if (
    typeof body.ext !== "string" ||
    typeof body.contentType !== "string" ||
    typeof body.size !== "number" ||
    !Number.isSafeInteger(body.size) ||
    body.size < 1
  ) {
    return fail("Invalid upload details.", 400);
  }
  if (body.size > rules.max) return fail(rules.tooBig, 413);

  const ext = body.ext.toLowerCase().replace(/^jpeg$/, "jpg");
  if (!(rules.exts as readonly string[]).includes(ext)) {
    return fail(rules.badType, 415);
  }

  const contentType = body.contentType.split(";")[0].trim().toLowerCase();
  const mappedExt = Object.entries(rules.types).find(([type]) => type === contentType)?.[1];
  if (mappedExt !== ext) {
    return fail(rules.badType, 415);
  }

  const signedContentType = kind === "audio"
    ? ext === "mp3"
      ? "audio/mpeg"
      : ext === "aac"
        ? "audio/aac"
        : "audio/mp4"
    : ext === "png"
      ? "image/png"
      : "image/jpeg";
  const key = `${kind === "audio" ? "audio" : "covers"}/${randomUUID()}.${ext}`;
  const uploadUrl = await signUpload(key, signedContentType);
  return NextResponse.json({
    uploadUrl,
    key,
    publicUrl: publicUrl(key),
    contentType: signedContentType,
  });
}
