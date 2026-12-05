import { Suspense } from "react";
import { ArtistPanel } from "@/components/admin/artist-panel";
import { ArtistsTable } from "@/components/admin/artists-table";

export const metadata = { title: "Artists" };

export default function AdminArtistsPage() {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-h1 font-extrabold">Artists</h1>
        <ArtistPanel />
      </div>
      <div className="mt-6">
        <Suspense fallback={<div aria-busy="true" className="h-96 rounded-md bg-surface" />}>
          <ArtistsTable />
        </Suspense>
      </div>
    </div>
  );
}
