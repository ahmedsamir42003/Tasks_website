"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Map, FolderGit2, Mic, User } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/roadmap", label: "Learn", icon: Map },
  { href: "/projects", label: "Projects", icon: FolderGit2 },
  { href: "/interview", label: "Interview", icon: Mic },
  { href: "/profile", label: "Profile", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-base-700/60 bg-base-950/95 backdrop-blur lg:hidden">
      <div className="flex items-center justify-around px-2 py-2">
        {NAV.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-md px-3 py-1.5 text-[11px] font-medium",
                active ? "text-primary-soft" : "text-slate-500"
              )}
            >
              <item.icon className={cn("h-5 w-5", active && "drop-shadow-[0_0_6px_rgba(139,124,246,0.7)]")} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
