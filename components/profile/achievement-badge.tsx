import * as Icons from "lucide-react";
import { cn } from "@/lib/utils";
import type { Achievement } from "@/lib/types";

export function AchievementBadge({ achievement, unlocked }: { achievement: Achievement; unlocked: boolean }) {
  const Icon = (Icons as any)[achievement.icon] ?? Icons.Trophy;

  return (
    <div
      className={cn(
        "hud-panel flex flex-col items-center gap-2 rounded-lg p-4 text-center transition-opacity",
        !unlocked && "opacity-40 grayscale"
      )}
    >
      <div
        className={cn(
          "flex h-12 w-12 items-center justify-center rounded-full",
          unlocked ? "bg-warning/20 text-warning shadow-glow-sm" : "bg-base-700 text-slate-500"
        )}
      >
        <Icon className="h-6 w-6" />
      </div>
      <p className="text-xs font-semibold text-slate-200">{achievement.name}</p>
      <p className="text-[11px] text-slate-500">{achievement.description}</p>
      <span className="font-mono text-[10px] text-primary-soft">+{achievement.xp_reward} XP</span>
    </div>
  );
}
