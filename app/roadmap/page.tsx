import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Stage, Task } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function RoadmapPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: stages }, { data: tasks }] = await Promise.all([
    supabase.from("stages").select("*").order("order_index"),
    supabase.from("tasks").select("id, stage_id, status").eq("user_id", user.id),
  ]);

  const byStage = new Map<string, Task[]>();
  for (const t of (tasks ?? []) as Task[]) {
    if (!t.stage_id) continue;
    byStage.set(t.stage_id, [...(byStage.get(t.stage_id) ?? []), t]);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-100">🗺️ Roadmap</h1>
        <p className="text-sm text-slate-400">Your full path from RAG foundations to interview-ready.</p>
      </div>

      <div className="relative flex flex-col gap-6 pl-6">
        <div className="absolute bottom-2 left-[11px] top-2 w-px bg-base-600" />
        {(stages ?? []).map((stage: Stage) => {
          const stageTasks = byStage.get(stage.id) ?? [];
          const done = stageTasks.filter((t) => t.status === "completed").length;
          const pct = stageTasks.length ? Math.round((done / stageTasks.length) * 100) : 0;

          return (
            <Link key={stage.id} href={`/stages/${stage.id}`} className="group relative">
              <span
                className="absolute -left-6 top-1.5 h-4 w-4 rounded-full border-4 border-base-900 shadow"
                style={{ background: stage.color }}
              />
              <div className="hud-panel rounded-lg p-5 transition-colors group-hover:border-primary/50">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">
                      Stage {stage.order_index}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-slate-100">{stage.name}</h3>
                    <p className="mt-1 text-sm text-slate-400">{stage.description}</p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-slate-600 transition-transform group-hover:translate-x-1 group-hover:text-primary-soft" />
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <Progress value={pct} className="flex-1" />
                  <span className="font-mono text-xs text-slate-400">{pct}%</span>
                  {stage.deadline && (
                    <Badge variant="outline" className="font-mono">
                      {stage.deadline}
                    </Badge>
                  )}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
