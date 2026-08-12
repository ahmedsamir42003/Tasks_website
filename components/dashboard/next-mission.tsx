import { Rocket, Clock, Flame } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Task } from "@/lib/types";
import { formatMinutes } from "@/lib/utils";

export function NextMission({ task, stageName }: { task: Task | null; stageName?: string }) {
  if (!task) {
    return (
      <div className="hud-panel hud-corners rounded-lg p-6 text-center">
        <p className="font-display text-lg font-semibold text-slate-100">All clear, Commander 🎖️</p>
        <p className="mt-1 text-sm text-slate-400">No pending missions right now — add a task or get ahead on the next stage.</p>
      </div>
    );
  }

  return (
    <div className="hud-panel hud-corners relative overflow-hidden rounded-lg p-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 animate-scan bg-gradient-to-b from-primary/10 to-transparent" />
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary-soft">Your Next Mission</p>
      <h3 className="mt-2 font-display text-2xl font-bold text-slate-100">{task.title}</h3>
      {task.description && <p className="mt-1 text-sm text-slate-400">{task.description}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        {stageName && <Badge variant="ai">{stageName}</Badge>}
        <span className="flex items-center gap-1.5 text-slate-400">
          <Clock className="h-4 w-4" /> {formatMinutes(task.estimated_minutes)}
        </span>
        <Badge variant={task.priority === "critical" ? "danger" : task.priority === "high" ? "warning" : "default"} className="capitalize">
          {task.priority}
        </Badge>
        <span className="flex items-center gap-1.5 font-mono text-warning">
          <Flame className="h-4 w-4" /> +{task.xp_reward} XP
        </span>
      </div>
      <a
        href="#timer"
        className="mt-5 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-glow-sm transition-colors hover:bg-primary-soft"
      >
        <Rocket className="h-4 w-4" /> START MISSION
      </a>
    </div>
  );
}
