import { Suspense } from "react";
import { GenresManager } from "@/components/admin/genres-manager";
import { listAdminGenres } from "@/lib/data/admin";

export const metadata = { title: "Genres" };

async function GenresPanel() {
  const genres = await listAdminGenres();
  return <GenresManager genres={genres} />;
}

export default function AdminGenresPage() {
  return (
    <div>
      <h1 className="font-display text-h1 font-extrabold">Genres</h1>
      <Suspense
        fallback={
          <div
            aria-busy="true"
            aria-label="Loading genres"
            className="mt-6 h-96 rounded-md bg-surface"
          />
        }
      >
        <GenresPanel />
      </Suspense>
    </div>
  );
}
