import Link from "next/link";
import { Cover } from "@/components/cover";
import { tracksHref, type Params } from "@/lib/admin-url";
import { listAdminTracks, type SortKey } from "@/lib/data/admin";
import { formatDate } from "@/lib/format";
import { StatusPill } from "./status-pill";

type RawParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

function SortTh({
  label,
  k,
  sort,
  dir,
  params,
  align = "left",
}: {
  label: string;
  k: SortKey;
  sort: SortKey;
  dir: "asc" | "desc";
  params: Params;
  align?: "left" | "right";
}) {
  const active = sort === k;
  const nextDir = active && dir === "asc" ? "desc" : "asc";
  return (
    <th
      scope="col"
      aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}
      className={`px-3 py-3 text-h3 font-bold ${align === "right" ? "text-right" : "text-left"}`}
    >
      <Link
        href={tracksHref(params, { sort: k, dir: nextDir, page: undefined })}
        className="inline-flex items-center gap-1 hover:text-accent-ink hover:underline"
      >
        {label}
        <span aria-hidden="true" className="w-3 text-muted">
          {active ? (dir === "asc" ? "↑" : "↓") : ""}
        </span>
      </Link>
    </th>
  );
}

export async function TracksTable({ searchParams }: { searchParams: Promise<RawParams> }) {
  const raw = await searchParams;
  const params: Params = {
    q: first(raw.q),
    genre: first(raw.genre),
    status: first(raw.status),
    sort: first(raw.sort),
    dir: first(raw.dir),
    page: first(raw.page),
  };

  const r = await listAdminTracks(params);
  const filtering = Boolean(params.q || params.genre || params.status);

  if (!r.hasAnyTracks) {
    return (
      <div className="py-12">
        <p className="max-w-md text-muted">
          No tracks yet. Add your first track to publish it to listeners.
        </p>
        <Link
          href="/admin/tracks/new"
          className="mt-4 inline-flex h-11 items-center rounded-md bg-accent px-4 font-bold text-accent-ink"
        >
          Add track
        </Link>
      </div>
    );
  }

  if (r.total === 0) {
    return (
      <div className="py-12">
        <p className="text-muted">No tracks match these filters.</p>
        {filtering && (
          <Link
            href="/admin/tracks"
            className="mt-4 inline-flex h-11 items-center rounded-md bg-surface-2 px-4 font-bold hover:bg-line"
          >
            Clear filters
          </Link>
        )}
      </div>
    );
  }

  const sortProps = {
    sort: r.sort,
    dir: r.dir as "asc" | "desc",
    params,
  };

  return (
    <>
      <table className="hidden w-full border-collapse tab:table">
        <caption className="sr-only">Tracks</caption>
        <thead className="sticky top-0 z-10 bg-bg">
          <tr className="border-b border-line">
            <th scope="col" className="w-14 px-3 py-3">
              <span className="sr-only">Cover</span>
            </th>
            <SortTh label="Title" k="title" {...sortProps} />
            <SortTh label="Artist" k="artist" {...sortProps} />
            <SortTh label="Genre" k="genre" {...sortProps} />
            <SortTh label="Status" k="status" {...sortProps} />
            <SortTh label="Released" k="released" {...sortProps} />
            <SortTh label="Plays" k="plays" align="right" {...sortProps} />
            <th scope="col" className="px-3 py-3 text-right text-h3 font-bold">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {r.rows.map((t) => (
            <tr key={t.id} className="h-12 border-b border-line hover:bg-surface">
              <td className="px-3 py-1">
                <Cover track={t} className="size-10 rounded-sm" />
              </td>
              <td className="max-w-[240px] truncate px-3 font-bold">{t.title}</td>
              <td className="max-w-[180px] truncate px-3 text-muted">{t.artist.name}</td>
              <td className="px-3 text-muted">{t.genre.name}</td>
              <td className="px-3">
                <StatusPill status={t.status} />
              </td>
              <td className="px-3 text-muted">{formatDate(t.releaseDate)}</td>
              <td className="tnum px-3 text-right text-muted">{t.plays.toLocaleString("en-NG")}</td>
              <td className="px-3 text-right">
                <Link
                  href={`/admin/tracks/${t.id}`}
                  aria-label={`Edit ${t.title}`}
                  className="inline-flex h-11 items-center rounded-md px-3 font-bold hover:bg-surface-2"
                >
                  Edit
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="space-y-2 tab:hidden">
        {r.rows.map((t) => (
          <li
            key={t.id}
            className="flex items-center gap-3 rounded-md bg-surface p-3"
          >
            <Cover track={t} className="size-12 shrink-0 rounded-sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{t.title}</p>
              <p className="truncate text-small text-muted">
                {t.artist.name} · {t.genre.name}
              </p>
              <div className="mt-1">
                <StatusPill status={t.status} />
              </div>
            </div>
            <Link
              href={`/admin/tracks/${t.id}`}
              aria-label={`Edit ${t.title}`}
              className="flex h-11 items-center rounded-md px-3 font-bold hover:bg-surface-2"
            >
              Edit
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center justify-between text-small text-muted">
        <p className="tnum">
          Showing {r.from} to {r.to} of {r.total}
        </p>
        {r.pageCount > 1 && (
          <nav aria-label="Pagination" className="flex gap-2">
            {r.page > 1 && (
              <Link
                href={tracksHref(params, { page: String(r.page - 1) })}
                className="flex h-11 items-center rounded-md bg-surface-2 px-4 font-bold text-text"
              >
                Previous
              </Link>
            )}
            {r.page < r.pageCount && (
              <Link
                href={tracksHref(params, { page: String(r.page + 1) })}
                className="flex h-11 items-center rounded-md bg-surface-2 px-4 font-bold text-text"
              >
                Next
              </Link>
            )}
          </nav>
        )}
      </div>
    </>
  );
}
