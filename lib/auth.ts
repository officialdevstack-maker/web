import "server-only";
import { createSpursNext } from "@spurs/auth/next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

export const spurs = createSpursNext({
  scope: "openid profile email",
  sessionSeconds: 7 * 24 * 60 * 60,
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

export async function getSession(): Promise<Session | null> {
  const user = await spurs.getUser();
  if (user) {
    return {
      id: user.sub,
      name: user.name || user.email || "Spur listener",
      email: user.email,
      role: adminSubjects().has(user.sub) ? "admin" : "listener",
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
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "admin") notFound();
  return session;
}
