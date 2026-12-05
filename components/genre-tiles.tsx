import Link from "next/link";
import { coverGradient } from "@/lib/cover";
import { getGenres } from "@/lib/data";

export async function GenreTiles() {
  const genres = await getGenres();

  return (
    <section aria-labelledby="browse-genres">
      <h2 id="browse-genres" className="font-display text-h2 font-bold">
        Browse by genre
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-3 tab:grid-cols-3 desk:grid-cols-5">
        {genres.map((g) => (
          <li key={g.id}>
            <Link
              href={`/search?q=${encodeURIComponent(g.name)}`}
              style={{ background: coverGradient(g.name) }}
              className="relative flex h-24 items-end overflow-hidden rounded-md p-3"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-black/25"
              />
              <span className="relative font-display text-h3 font-bold text-white">
                {g.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
