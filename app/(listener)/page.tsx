import { Cover } from "@/components/cover";
import { formatDuration, greeting } from "@/lib/format";
import { getTrending } from "@/lib/data";

export default async function Home() {
  const trending = await getTrending();

  return (
    <div className="pt-4">
      <h1 className="font-display text-h1 font-extrabold">{greeting()}</h1>
      <p className="mt-1 text-muted">Pick something and press play.</p>

      <ul className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-4">
        {trending.map((t) => (
          <li key={t.id}>
            <Cover track={t} className="w-full rounded-md" />
            <p className="mt-2 truncate text-h3 font-bold">{t.title}</p>
            <p className="truncate text-small text-muted">
              {t.artist.name} ·{" "}
              <span className="tnum">{formatDuration(t.durationSec)}</span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
