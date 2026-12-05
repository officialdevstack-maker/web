import { Suspense } from "react";
import { SignInLink } from "@/components/auth/sign-in-link";
import { getSession } from "@/lib/auth";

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

  return (
    session ? (
      <p className="mt-3 text-muted">
        Your saved songs and playlists will appear here.
      </p>
    ) : (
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
    )
  );
}
