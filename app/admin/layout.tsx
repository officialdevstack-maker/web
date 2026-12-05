import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense, type ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { ToastProvider } from "@/components/admin/toast";
import { requireAdmin } from "@/lib/auth";

export const instant = false;

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Spur Admin" },
  robots: { index: false, follow: false },
};

async function AdminGate({ children }: { children: ReactNode }) {
  await io();
  await requireAdmin();
  return <>{children}</>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <div className="flex min-h-dvh flex-col tab:flex-row">
        <AdminNav />
        <div className="min-w-0 flex-1 px-4 py-6 tab:px-8">
          <div className="mx-auto max-w-[1200px]">
            <Suspense fallback={null}>
              <AdminGate>{children}</AdminGate>
            </Suspense>
          </div>
        </div>
      </div>
    </ToastProvider>
  );
}
