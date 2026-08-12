"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";
import { BottomNav } from "./bottom-nav";

const NO_CHROME_ROUTES = ["/login", "/signup", "/"];

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const hideChrome = NO_CHROME_ROUTES.includes(pathname);

  if (hideChrome) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-base-900">
      <div className="mx-auto flex max-w-[1600px]">
        <Sidebar />
        <main className="min-h-screen flex-1 pb-24 lg:pb-0">
          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</div>
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
