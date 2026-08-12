"use client";

import { useState, useTransition } from "react";
import { Clock, CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { rescheduleTask } from "@/lib/actions";
import { formatMinutes, todayIso } from "@/lib/utils";
import type { Task } from "@/lib/types";

export function CatchUpRow({ task, stageName }: { task: Task; stageName?: string }) {
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);

  function moveToToday() {
    setDone(true);
    startTransition(() => rescheduleTask(task.id, todayIso()));
  }

  function moveTomorrow() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    setDone(true);
    startTransition(() => rescheduleTask(task.id, d.toISOString().slice(0, 10)));
  }

  if (done) return null;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-md border border-base-700/60 px-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-slate-200">{task.title}</p>
        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          {stageName && <span>{stageName}</span>}
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" /> {formatMinutes(task.estimated_minutes)}
          </span>
          {task.deadline && (
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3 w-3" /> was due {task.scheduled_date}
            </span>
          )}
        </div>
      </div>
      <Badge variant={task.priority === "critical" ? "danger" : task.priority === "high" ? "warning" : "default"} className="capitalize">
        {task.priority}
      </Badge>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={pending} onClick={moveToToday}>
          Today
        </Button>
        <Button size="sm" variant="ghost" disabled={pending} onClick={moveTomorrow}>
          Tomorrow
        </Button>
      </div>
    </div>
  );
}
