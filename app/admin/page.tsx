import Link from "next/link";
import { Suspense } from "react";
import { PlaysChart } from "@/components/admin/plays-chart";
import { StatCard } from "@/components/admin/stat-card";
import { StatusPill } from "@/components/admin/status-pill";
import { getDashboard } from "@/lib/data/admin";
import { formatDate } from "@/lib/format";

export const instant = false;

export const metadata = { title: "Overview" };

function OverviewSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading overview" className="space-y-8">
      <div className="grid grid-cols-2 gap-3 desk:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 rounded-lg bg-surface" />
        ))}
      </div>
      <div className="h-56 rounded-lg bg-surface" />
    </div>
  );
}

async function Overview() {
  const { counts, series, top, recent } = await getDashboard();
  const drafts = counts.tracks - counts.published;

  return (
    <>
      <div className="grid grid-cols-2 gap-3 desk:grid-cols-4">
        <StatCard
          label="Tracks"
          value={counts.tracks}
          href="/admin/tracks"
          detail={`${counts.published} published, ${drafts} draft`}
        />
        <StatCard
          label="Artists"
          value={counts.artists}
          href="/admin/artists"
          detail={`${counts.verified} verified`}
        />
        <StatCard label="Genres" value={counts.genres} href="/admin/genres" />
        <StatCard label="Plays, last 7 days" value={counts.plays7} />
      </div>

      <div className="mt-8 grid gap-8 desk:grid-cols-[1fr_320px]">
        <section aria-labelledby="plays-heading">
          <h2 id="plays-heading" className="font-display text-h2 font-bold">
            Plays over the last 30 days
          </h2>
          <PlaysChart data={series} />
        </section>

        <section aria-labelledby="top-heading">
          <h2 id="top-heading" className="font-display text-h2 font-bold">
            Top tracks
          </h2>
          {top.length === 0 ? (
            <p className="mt-3 text-muted">No published tracks yet.</p>
          ) : (
            <ol className="mt-3 space-y-1">
              {top.map((track, index) => (
                <li key={track.id} className="flex items-center gap-3 rounded-md px-2 py-2">
                  <span className="tnum w-5 text-muted">{index + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{track.title}</span>
                    <span className="block truncate text-small text-muted">
                      {track.artistName}
                    </span>
                  </span>
                  <span className="tnum text-small text-muted">
                    {track.plays.toLocaleString("en-NG")}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <section aria-labelledby="recent-heading" className="mt-8">
        <h2 id="recent-heading" className="font-display text-h2 font-bold">
          Recently added
        </h2>
        {recent.length === 0 ? (
          <p className="mt-3 text-muted">
            No tracks yet. Add your first track to publish it to listeners.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-line">
            {recent.map((track) => (
              <li
                key={track.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3"
              >
                <Link
                  href={`/admin/tracks/${track.id}`}
                  className="min-w-0 flex-1 hover:underline"
                >
                  <span className="block truncate font-bold">{track.title}</span>
                  <span className="block truncate text-small text-muted">
                    {track.artistName}
                  </span>
                </Link>
                <StatusPill status={track.status} />
                <span className="text-small text-muted">
                  {formatDate(track.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export default function AdminOverviewPage() {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-h1 font-extrabold">Overview</h1>
        <Link
          href="/admin/tracks/new"
          className="inline-flex h-11 items-center rounded-md bg-accent px-4 font-bold text-accent-ink"
        >
          Add track
        </Link>
      </div>
      <div className="mt-6">
        <Suspense fallback={<OverviewSkeleton />}>
          <Overview />
        </Suspense>
      </div>
    </div>
  );
}
