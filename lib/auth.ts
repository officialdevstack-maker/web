import "server-only";
import { createSpursNext } from "@spurs/auth/next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { cache } from "react";
import { sql } from "./db";

export const spurs = createSpursNext({
  scope: "openid profile email",
  logoutRedirect: "/signed-out",
});

export type Session = {
  id: string;
  name: string;
  email?: string;
  role: "listener" | "admin";
};

const adminSubjects = () =>
  new Set(
    (process.env.SPUR_MUSIC_ADMIN_SUBJECTS ?? "")
      .split(",")
      .map((subject) => subject.trim())
      .filter(Boolean),
  );

export const isAdminSubject = (id: string) => adminSubjects().has(id);

async function accountState(user: { sub: string; name?: string; email?: string }) {
  try {
    const name = user.name || user.email || "Spur listener";
    const email = user.email ?? null;
    const [row] = await sql<{ suspended: boolean; stale: boolean }[]>`
      select suspended, last_seen_at < now() - interval '1 hour' as stale
      from users where id = ${user.sub}`;
    if (!row) {
      await sql`
        insert into users (id, name, email)
        values (${user.sub}, ${name}, ${email})
        on conflict (id) do nothing
      `;
      return { suspended: false };
    }
    if (row.stale) {
      await sql`
        update users
        set name = ${name}, email = ${email}, last_seen_at = now()
        where id = ${user.sub}
      `;
    }
    return { suspended: row.suspended };
  } catch (error) {
    console.error("Could not sync user.", error instanceof Error ? error.name : "Unknown error");
    return { suspended: false };
  }
}

export const getSession = cache(async (): Promise<Session | null> => {
  const user = await spurs.getUser();
  if (user) {
    const admin = isAdminSubject(user.sub);
    const { suspended } = await accountState(user);
    if (suspended && !admin) return null;
    return {
      id: user.sub,
      name: user.name || user.email || "Spur listener",
      email: user.email,
      role: admin ? "admin" : "listener",
    };
  }

  if (process.env.NODE_ENV !== "production") {
    const role = (await cookies()).get("spur_dev_role")?.value;
    if (role === "admin") {
      return { id: "dev-admin", name: "Dev Admin", role };
    }
    if (role === "listener") {
      return { id: "dev-user", name: "Dev Listener", role };
    }
  }
  return null;
});

export async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "admin") notFound();
  return session;
}
