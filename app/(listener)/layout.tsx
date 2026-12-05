import type { ReactNode } from "react";
import { PlayerBar } from "@/components/player-bar";
import { PlayerProvider } from "@/components/player-provider";
import { Sidebar } from "@/components/sidebar";
import { TabBar } from "@/components/tab-bar";
import { TopBar } from "@/components/top-bar";

export default function ListenerLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <PlayerProvider>
      <div className="flex h-dvh flex-col">
        <div className="flex min-h-0 flex-1">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <TopBar />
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
    </PlayerProvider>
  );
}
