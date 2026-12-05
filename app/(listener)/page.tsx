import { Greeting } from "@/components/greeting";
import { HomeContent } from "@/components/home-content";
import { getGenres, getShelfByGenre, getTrending } from "@/lib/data";

export default async function Home() {
  const [genres, trending] = await Promise.all([getGenres(), getTrending()]);
  const shelves = await Promise.all(
    genres.map(async (genre) => ({
      genre,
      tracks: await getShelfByGenre(genre.slug),
    })),
  );

  return (
    <div className="pt-4">
      <Greeting />
      <HomeContent genres={genres} trending={trending} shelves={shelves} />
    </div>
  );
}
