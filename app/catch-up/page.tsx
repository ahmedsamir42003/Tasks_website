import { AlarmClockCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { CatchUpRow } from "@/components/dashboard/catch-up-row";
import { todayIso } from "@/lib/utils";
import type { Task, Stage } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function CatchUpPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const today = todayIso();
  const [{ data: tasks }, { data: stages }] = await Promise.all([
    supabase
      .from("tasks")
      .select("*")
      .eq("user_id", user.id)
      .neq("status", "completed")
      .neq("status", "skipped")
      .lt("scheduled_date", today),
    supabase.from("stages").select("*"),
  ]);

  const stageMap = new Map((stages ?? []).map((s: Stage) => [s.id, s]));
  const prioRank: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };

  const sorted = ((tasks ?? []) as Task[]).sort((a, b) => {
    const aDeadline = a.deadline ?? "9999-12-31";
    const bDeadline = b.deadline ?? "9999-12-31";
    if (aDeadline !== bDeadline) return aDeadline < bDeadline ? -1 : 1;
    if (a.priority !== b.priority) return (prioRank[a.priority] ?? 9) - (prioRank[b.priority] ?? 9);
    return b.estimated_minutes - a.estimated_minutes;
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-slate-100">
          <AlarmClockCheck className="h-6 w-6 text-warning" /> Catch-up Zone
        </h1>
        <p className="text-sm text-slate-400">
          Missed tasks land here instead of piling onto tomorrow. Sorted by deadline, then importance, then time.
        </p>
      </div>

      {sorted.length === 0 ? (
        <div className="hud-panel rounded-lg p-10 text-center">
          <p className="font-display text-lg text-slate-200">You&apos;re fully caught up 🎯</p>
          <p className="mt-1 text-sm text-slate-500">Nothing overdue. Keep the streak alive.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {sorted.map((task) => (
            <CatchUpRow key={task.id} task={task} stageName={stageMap.get(task.stage_id ?? "")?.name} />
          ))}
        </div>
      )}
    </div>
  );
}
