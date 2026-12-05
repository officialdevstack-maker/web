import Link from "next/link";
import { listAdminUsers } from "@/lib/data/admin";
import { formatDate } from "@/lib/format";
import { StatusPill } from "./status-pill";
import { UserActions } from "./user-actions";

type RawParams = Record<string, string | string[] | undefined>;
const first = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;
const field =
  "h-11 w-full rounded-sm border border-line bg-bg px-3 text-body";

export async function UsersView({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  const raw = await searchParams;
  const q = first(raw.q) ?? "";
  const status = first(raw.status) ?? "";
  const result = await listAdminUsers({ q, status });

  if (!result.hasAnyUsers) {
    return (
      <p className="max-w-md py-12 text-muted">
        No users yet. People appear here after they sign in with Spur Accounts.
      </p>
    );
  }

  return (
    <>
      <form
        method="get"
        role="search"
        className="grid gap-3 tab:grid-cols-[1fr_180px_auto]"
      >
        <label className="block text-small font-medium">
          Search
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Name or email"
            autoComplete="off"
            className={`${field} mt-1`}
          />
        </label>
        <label className="block text-small font-medium">
          Status
          <select
            name="status"
            defaultValue={status}
            className={`${field} mt-1`}
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </label>
        <button
          type="submit"
          className="h-11 rounded-md bg-surface-2 px-4 font-bold hover:bg-line tab:self-end"
        >
          Filter
        </button>
      </form>

      {result.total === 0 ? (
        <div className="py-12">
          <p className="text-muted">No users match these filters.</p>
          {result.filtering && (
            <Link
              href="/admin/users"
              className="mt-4 inline-flex h-11 items-center rounded-md bg-surface-2 px-4 font-bold hover:bg-line"
            >
              Clear filters
            </Link>
          )}
        </div>
      ) : (
        <>
          <table className="mt-6 hidden w-full border-collapse tab:table">
            <caption className="sr-only">Users</caption>
            <thead className="sticky top-0 z-10 bg-bg">
              <tr className="border-b border-line">
                <th scope="col" className="px-3 py-3 text-left text-h3 font-bold">User</th>
                <th scope="col" className="px-3 py-3 text-left text-h3 font-bold">Role</th>
                <th scope="col" className="px-3 py-3 text-left text-h3 font-bold">Status</th>
                <th scope="col" className="px-3 py-3 text-left text-h3 font-bold">Joined</th>
                <th scope="col" className="px-3 py-3 text-left text-h3 font-bold">Last seen</th>
                <th scope="col" className="px-3 py-3 text-right">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {result.users.map((user) => (
                <tr key={user.id} className="h-16 border-b border-line hover:bg-surface">
                  <td className="max-w-[280px] px-3">
                    <p className="truncate font-bold">{user.name}</p>
                    {user.email && (
                      <p className="truncate text-small text-muted">{user.email}</p>
                    )}
                  </td>
                  <td className="px-3 text-muted">
                    {user.isAdmin ? "Admin" : "Listener"}
                  </td>
                  <td className="px-3">
                    <StatusPill status={user.suspended ? "suspended" : "active"} />
                  </td>
                  <td className="px-3 text-muted">{formatDate(user.createdAt)}</td>
                  <td className="px-3 text-muted">{formatDate(user.lastSeenAt)}</td>
                  <td className="px-3 text-right">
                    {user.isAdmin ? null : (
                      <UserActions
                        id={user.id}
                        name={user.name}
                        suspended={user.suspended}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="mt-6 space-y-2 tab:hidden">
            {result.users.map((user) => (
              <li
                key={user.id}
                className="flex items-center gap-3 rounded-md bg-surface p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{user.name}</p>
                  {user.email && (
                    <p className="truncate text-small text-muted">{user.email}</p>
                  )}
                  <div className="mt-1 flex items-center gap-2">
                    <StatusPill status={user.suspended ? "suspended" : "active"} />
                    <span className="text-small text-muted">
                      {user.isAdmin ? "Admin" : "Listener"}
                    </span>
                  </div>
                </div>
                {user.isAdmin ? null : (
                  <UserActions
                    id={user.id}
                    name={user.name}
                    suspended={user.suspended}
                  />
                )}
              </li>
            ))}
          </ul>

          <p className="tnum mt-4 text-small text-muted">
            {result.total > result.users.length
              ? `Showing the latest ${result.users.length} of ${result.total}`
              : `${result.total} users`}
          </p>
        </>
      )}
    </>
  );
}
