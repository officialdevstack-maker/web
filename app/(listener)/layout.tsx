import type { ReactNode } from "react";
import { Suspense } from "react";
import { PlayerBar } from "@/components/player-bar";
import { PlayerProvider } from "@/components/player-provider";
import { LikesProvider } from "@/components/likes-provider";
import { Sidebar } from "@/components/sidebar";
import { TabBar } from "@/components/tab-bar";
import { TopBar, TopBarFallback } from "@/components/top-bar";

export default async function ListenerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <PlayerProvider>
      <LikesProvider>
        <div className="flex h-dvh flex-col">
          <div className="flex min-h-0 flex-1">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col">
              <Suspense fallback={<TopBarFallback />}>
                <TopBar />
              </Suspense>
              <main className="flex-1 overflow-y-auto">
                <div className="mx-auto max-w-[1400px] px-4 pb-8 tab:px-8">
                  {children}
                </div>
              </main>
            </div>
          </div>
          <PlayerBar />
          <TabBar />
        </div>
      </LikesProvider>
    </PlayerProvider>
  );
}
