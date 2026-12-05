import "server-only";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

export type Session = {
  id: string;
  name: string;
  role: "listener" | "admin";
};

/**
 * TEMPORARY until Spur SSO. Reads a dev cookie, and always returns
 * null in production so /admin stays locked.
 */
export async function getSession(): Promise<Session | null> {
  if (process.env.NODE_ENV === "production") return null;

  const role = (await cookies()).get("spur_dev_role")?.value;
  if (role === "admin") return { id: "dev-admin", name: "Dev Admin", role };
  if (role === "listener") return { id: "dev-user", name: "Dev Listener", role };
  return null;
}

export async function requireAdmin() {
  const session = await getSession();
  if (!session || session.role !== "admin") notFound();
  return session;
}
