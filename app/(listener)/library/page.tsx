import { Suspense } from "react";
import { SignInLink } from "@/components/auth/sign-in-link";
import { getSession } from "@/lib/auth";
import { TrackRow } from "@/components/track-row";
import { listLikedTracks } from "@/lib/data/likes";

export const metadata = { title: "Library" };

export default function LibraryPage() {
  return (
    <section className="pt-4">
      <h1 className="font-display text-h1 font-extrabold">Library</h1>
      <Suspense
        fallback={<div className="mt-6 h-36 max-w-lg rounded-lg bg-surface" />}
      >
        <LibraryContent />
      </Suspense>
    </section>
  );
}

async function LibraryContent() {
  const session = await getSession();
  if (!session) {
    return (
      <div className="mt-6 max-w-lg rounded-lg bg-surface p-5">
        <h2 className="text-h2 font-bold">Your music, saved</h2>
        <p className="mt-2 text-muted">
          Sign in with Spur Accounts to save songs and build playlists.
        </p>
        <SignInLink
          href="/auth/login?return_to=%2Flibrary"
          className="mt-4 inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-small font-bold text-accent-ink"
        >
          Sign in
        </SignInLink>
      </div>
    );
  }

  const tracks = await listLikedTracks(session.id);
  return (
    <section aria-labelledby="liked-heading" className="mt-6">
      <h2 id="liked-heading" className="font-display text-h2 font-bold">
        Liked songs <span className="tnum text-muted">({tracks.length})</span>
      </h2>
      {tracks.length === 0 ? (
        <p className="mt-3 max-w-md text-muted">
          No liked songs yet. Tap the heart on a song to save it.
        </p>
      ) : (
        <ul className="mt-2">
          {tracks.map((track) => (
            <li key={track.id}>
              <TrackRow track={track} queue={tracks} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
