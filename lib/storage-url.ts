import "server-only";

export function publicUrl(key: string | null): string | null {
  if (!key) return null;
  if (process.env.NODE_ENV !== "production" && /^audio\/sample-\d+\.mp3$/.test(key)) {
    return `/${key}`;
  }
  const base = process.env.B2_PUBLIC_BASE_URL?.replace(/\/+$/, "") ?? "";
  return `${base}/${key}`;
}
