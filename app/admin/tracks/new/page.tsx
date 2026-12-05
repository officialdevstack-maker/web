import { connection } from "next/server";
import { Suspense } from "react";
import { TrackForm } from "@/components/admin/track-form";
import { getFormOptions } from "@/lib/data/admin";

export const instant = false;

export const metadata = { title: "Add track" };

async function NewTrack() {
  await connection();
  const options = await getFormOptions();
  const defaultDate = new Date().toISOString().slice(0, 10);
  return <TrackForm {...options} defaultDate={defaultDate} />;
}

export default function NewTrackPage() {
  return (
    <Suspense fallback={<div aria-busy="true" className="h-96 rounded-md bg-surface" />}>
      <NewTrack />
    </Suspense>
  );
}
