import Link from "next/link";

export const metadata = { title: "Signed out" };

export default async function SignedOutPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const signInError = error === "signin";
  const logoutError = error === "logout";

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-5 text-center">
      <h1 className="font-display text-h1 font-extrabold">
        {signInError
          ? "We could not complete sign in"
          : logoutError
            ? "We could not complete sign out"
            : "You’re signed out"}
      </h1>
      <p className="text-muted">
        {signInError
          ? "We could not complete sign in. Please try again."
          : logoutError
            ? "You are signed out of Spur Music, but Spur Accounts may still be open."
            : "Your Spur Music session has ended."}
      </p>
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-surface-2 px-4 py-2 text-small font-bold"
        >
          Back to music
        </Link>
        {signInError && (
          <Link
            href="/auth/login"
            className="rounded-full bg-accent px-4 py-2 text-small font-bold text-accent-ink"
          >
            Try again
          </Link>
        )}
      </div>
    </main>
  );
}
