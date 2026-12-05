import Link from "next/link";
import { Suspense } from "react";
import { TrackFilters } from "@/components/admin/track-filters";
import { TracksTable } from "@/components/admin/tracks-table";
import { getGenres } from "@/lib/data";

export const instant = false;

export const metadata = { title: "Tracks" };

async function Filters() {
  const genres = await getGenres();
  return <TrackFilters genres={genres} />;
}

function TableSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading tracks" className="space-y-2">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="h-12 rounded-sm bg-surface" />
      ))}
    </div>
  );
}

export default function AdminTracksPage({ searchParams }: PageProps<"/admin/tracks">) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-h1 font-extrabold">Tracks</h1>
        <Link
          href="/admin/tracks/new"
          className="inline-flex h-11 items-center rounded-md bg-accent px-4 font-bold text-accent-ink"
        >
          Add track
        </Link>
      </div>

      <div className="mt-6">
        <Suspense fallback={<div className="h-[68px]" />}>
          <Filters />
        </Suspense>
      </div>

      <div className="mt-6">
        <Suspense fallback={<TableSkeleton />}>
          <TracksTable searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
