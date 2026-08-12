"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { updateTopicStatus, deleteTopic } from "@/lib/actions";
import { cn } from "@/lib/utils";
import type { Topic } from "@/lib/types";

const STATUS_CYCLE = ["not_started", "learning", "review", "completed"] as const;
const STATUS_LABEL: Record<string, string> = {
  not_started: "Not started",
  learning: "Learning",
  review: "Review",
  completed: "Completed",
};
const STATUS_COLOR: Record<string, string> = {
  not_started: "bg-base-600 text-slate-300",
  learning: "bg-ml/20 text-ml",
  review: "bg-warning/20 text-warning",
  completed: "bg-success/20 text-success",
};
const IMPORTANCE_VARIANT: Record<string, "danger" | "warning" | "default" | "outline"> = {
  critical: "danger",
  high: "warning",
  medium: "default",
  low: "outline",
};

export function TopicRow({ topic }: { topic: Topic }) {
  const [status, setStatus] = useState(topic.status);
  const [removed, setRemoved] = useState(false);
  const [, startTransition] = useTransition();

  function cycle() {
    const idx = STATUS_CYCLE.indexOf(status as any);
    const next = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
    setStatus(next);
    startTransition(() => updateTopicStatus(topic.id, next));
  }

  function remove() {
    setRemoved(true);
    startTransition(() => deleteTopic(topic.id));
  }

  if (removed) return null;

  return (
    <div className="flex items-center gap-3 rounded-md px-3 py-2.5 hover:bg-base-800/60">
      <button
        onClick={cycle}
        className={cn("rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors", STATUS_COLOR[status])}
      >
        {STATUS_LABEL[status]}
      </button>
      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-sm text-slate-200", status === "completed" && "text-slate-500 line-through")}>
          {topic.name}
        </p>
        {topic.description && <p className="truncate text-xs text-slate-500">{topic.description}</p>}
      </div>
      <Badge variant={IMPORTANCE_VARIANT[topic.importance]} className="capitalize">
        {topic.importance}
      </Badge>
      {topic.estimated_hours != null && (
        <span className="hidden font-mono text-xs text-slate-500 sm:inline">{topic.estimated_hours}h</span>
      )}
      <button onClick={remove} className="text-slate-600 hover:text-danger">
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
