import { GenresManager } from "@/components/admin/genres-manager";
import { listAdminGenres } from "@/lib/data/admin";

export const metadata = { title: "Genres" };

export default async function AdminGenresPage() {
  const genres = await listAdminGenres();
  return (
    <div>
      <h1 className="font-display text-h1 font-extrabold">Genres</h1>
      <GenresManager genres={genres} />
    </div>
  );
}
