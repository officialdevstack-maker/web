export type Params = Record<string, string | undefined>;

export function tracksHref(current: Params, patch: Params = {}) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...current, ...patch })) {
    if (v) sp.set(k, v);
  }
  const s = sp.toString();
  return s ? `/admin/tracks?${s}` : "/admin/tracks";
}
