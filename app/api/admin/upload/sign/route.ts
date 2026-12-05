import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { sameOrigin } from "@/lib/same-origin";
import { CONTENT_TYPES, UPLOAD_RULES, signUpload } from "@/lib/storage";
import { publicUrl } from "@/lib/storage-url";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (session?.role !== "admin") return fail("Not found", 404);
  if (!sameOrigin(request)) return fail("Forbidden", 403);

  const parsed: unknown = await request.json().catch(() => null);
  if (!isRecord(parsed)) return fail("Unknown upload type.", 400);
  const kind = parsed.kind;
  if (kind !== "audio" && kind !== "cover") return fail("Unknown upload type.", 400);
  const rules = UPLOAD_RULES[kind];

  const ext = typeof parsed.ext === "string"
    ? parsed.ext.toLowerCase().replace(/^jpeg$/, "jpg")
    : "";
  const size = typeof parsed.size === "number" ? parsed.size : Number.NaN;
  if (!(rules.exts as readonly string[]).includes(ext)) return fail(rules.badType, 415);
  if (!Number.isFinite(size) || size <= 0) return fail("That file is empty. Choose another file.", 400);
  if (size > rules.max) return fail(rules.tooBig, 413);

  const key = `${rules.prefix}/${randomUUID()}.${ext}`;
  const contentType = CONTENT_TYPES[ext];
  const uploadUrl = await signUpload(key, contentType);
  return NextResponse.json({
    uploadUrl,
    key,
    publicUrl: publicUrl(key),
    contentType,
  });
}
