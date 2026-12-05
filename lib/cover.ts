function hueFromTitle(title: string) {
  let hash = 0;
  for (const ch of title) hash = (hash * 31 + ch.charCodeAt(0)) % 360;
  return hash;
}

export function coverGradient(title: string) {
  const h = hueFromTitle(title);
  return `linear-gradient(135deg, hsl(${h} 70% 45%), hsl(${(h + 60) % 360} 70% 30%))`;
}

export function coverInitials(title: string) {
  return title.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2);
}
