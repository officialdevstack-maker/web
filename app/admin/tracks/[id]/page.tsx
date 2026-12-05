import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteTrack } from "@/components/admin/delete-track";
import { TrackForm } from "@/components/admin/track-form";
import { getAdminTrack, getFormOptions } from "@/lib/data/admin";

export const instant = false;

export const metadata = { title: "Edit track" };

async function EditTrack({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [track, options] = await Promise.all([getAdminTrack(id), getFormOptions()]);
  if (!track) notFound();

  return (
    <>
      <TrackForm key={`${track.id}-${track.status}`} track={track} {...options} defaultDate={track.releaseDate} />
      <div className="mt-12 border-t border-line pt-6">
        <DeleteTrack id={track.id} title={track.title} />
      </div>
    </>
  );
}

export default function EditTrackPage({ params }: PageProps<"/admin/tracks/[id]">) {
  return (
    <Suspense fallback={<div aria-busy="true" className="h-96 rounded-md bg-surface" />}>
      <EditTrack params={params} />
    </Suspense>
  );
}
