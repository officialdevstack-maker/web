"use server";

import { revalidatePath } from "next/cache";
import { setUserSuspended } from "@/lib/data/admin";

export async function setUserSuspendedAction(id: string, suspended: boolean) {
  const result = await setUserSuspended(id, suspended);
  if (!result.ok) {
    return { ok: false as const, message: result.message };
  }
  revalidatePath("/admin/users");
  return { ok: true as const };
}
