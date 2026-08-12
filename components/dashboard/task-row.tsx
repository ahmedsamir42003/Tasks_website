"use client";

import { useState, useTransition } from "react";
import confetti from "canvas-confetti";
import { Clock, Flame } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toaster";
import { completeTask, uncompleteTask } from "@/lib/actions";
import { formatMinutes, cn } from "@/lib/utils";
import type { Task } from "@/lib/types";

const PRIORITY_VARIANT: Record<string, "danger" | "warning" | "default" | "outline"> = {
  critical: "danger",
  high: "warning",
  medium: "default",
  low: "outline",
};

export function TaskRow({ task, stageName }: { task: Task; stageName?: string }) {
  const [completed, setCompleted] = useState(task.status === "completed");
  const [pending, startTransition] = useTransition();
  const { toast } = useToast();

  function handleToggle(next: boolean) {
    setCompleted(next);
    startTransition(async () => {
      try {
        if (next) {
          const result = await completeTask(task.id);
          if (!result.alreadyDone) {
            toast({ kind: "xp", title: `+${result.xp} XP`, description: task.title });
            confetti({
              particleCount: 60,
              spread: 65,
              origin: { y: 0.7 },
              colors: ["#6C5CE7", "#4F8DFD", "#22C55E"],
            });
          }
        } else {
          await uncompleteTask(task.id);
        }
      } catch {
        setCompleted(!next);
        toast({ kind: "error", title: "Couldn't update task", description: "Please try again." });
      }
    });
  }

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-md border border-transparent px-3 py-3 transition-colors",
        completed ? "bg-success/5" : "hover:border-base-600 hover:bg-base-800/60"
      )}
    >
      <Checkbox checked={completed} onCheckedChange={handleToggle} className={pending ? "opacity-60" : ""} />
      <div className="min-w-0 flex-1">
        <p className={cn("text-sm font-medium text-slate-200", completed && "text-slate-500 line-through")}>
          {task.title}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          {stageName && <span>{stageName}</span>}
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" /> {formatMinutes(task.estimated_minutes)}
          </span>
        </div>
      </div>
      <Badge variant={PRIORITY_VARIANT[task.priority] ?? "default"} className="capitalize">
        {task.priority}
      </Badge>
      <span className="flex items-center gap-1 font-mono text-xs text-warning">
        <Flame className="h-3 w-3" /> +{task.xp_reward}
      </span>
    </div>
  );
}
