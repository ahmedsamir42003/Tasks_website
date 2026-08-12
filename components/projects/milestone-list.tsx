"use client";

import { useState, useTransition } from "react";
import confetti from "canvas-confetti";
import { Checkbox } from "@/components/ui/checkbox";
import { toggleProjectMilestone } from "@/lib/actions";
import { cn } from "@/lib/utils";

interface Milestone {
  label: string;
  done: boolean;
}

export function MilestoneList({ projectId, milestones }: { projectId: string; milestones: Milestone[] }) {
  const [items, setItems] = useState(milestones);
  const [, startTransition] = useTransition();

  function toggle(index: number) {
    const wasDone = items[index].done;
    setItems((prev) => prev.map((m, i) => (i === index ? { ...m, done: !m.done } : m)));
    if (!wasDone) {
      confetti({ particleCount: 40, spread: 55, origin: { y: 0.7 } });
    }
    startTransition(() => toggleProjectMilestone(projectId, index));
  }

  return (
    <div className="flex flex-col gap-1">
      {items.map((m, i) => (
        <label key={i} className="flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 hover:bg-base-800/60">
          <Checkbox checked={m.done} onCheckedChange={() => toggle(i)} />
          <span className={cn("text-sm text-slate-200", m.done && "text-slate-500 line-through")}>{m.label}</span>
        </label>
      ))}
    </div>
  );
}
