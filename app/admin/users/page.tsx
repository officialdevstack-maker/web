import { Suspense } from "react";
import { UsersView } from "@/components/admin/users-table";

export const instant = false;

export const metadata = { title: "Users" };

export default function AdminUsersPage({
  searchParams,
}: PageProps<"/admin/users">) {
  return (
    <div>
      <h1 className="font-display text-h1 font-extrabold">Users</h1>
      <div className="mt-6">
        <Suspense
          fallback={
            <div
              aria-busy="true"
              aria-label="Loading users"
              className="h-96 rounded-md bg-surface"
            />
          }
        >
          <UsersView searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
