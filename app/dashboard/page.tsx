import { Rocket, Clock, Flame, Target, TrendingUp, CalendarClock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { StatCard } from "@/components/dashboard/stat-card";
import { XpBar } from "@/components/dashboard/xp-bar";
import { Countdown } from "@/components/dashboard/countdown";
import { NextMission } from "@/components/dashboard/next-mission";
import { StudyTimer } from "@/components/dashboard/study-timer";
import { TaskRow } from "@/components/dashboard/task-row";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { formatMinutes, todayIso } from "@/lib/utils";
import type { Task, Stage } from "@/lib/types";

export const dynamic = "force-dynamic";

function startOfWeekIso() {
  const d = new Date();
  const day = d.getDay() === 0 ? 7 : d.getDay();
  d.setDate(d.getDate() - day + 1);
  return d.toISOString().slice(0, 10);
}
function startOfMonthIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: profile }, { data: stages }, { data: allTasks }, { data: sessions }] = await Promise.all([
    supabase.from("profiles").select("*").eq("user_id", user.id).single(),
    supabase.from("stages").select("*").order("order_index"),
    supabase.from("tasks").select("*").eq("user_id", user.id),
    supabase.from("study_sessions").select("minutes, date").eq("user_id", user.id),
  ]);

  const tasks = (allTasks ?? []) as Task[];
  const today = todayIso();

  const completedCount = tasks.filter((t) => t.status === "completed").length;
  const overallProgress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const todaysTasks = tasks
    .filter((t) => t.scheduled_date === today)
    .sort((a, b) => (a.status === "completed" ? 1 : 0) - (b.status === "completed" ? 1 : 0));

  const pending = tasks.filter((t) => t.status !== "completed" && t.status !== "skipped");
  const nextMission =
    [...pending].sort((a, b) => {
      const prioRank: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
      const aDeadline = a.deadline ?? "9999-12-31";
      const bDeadline = b.deadline ?? "9999-12-31";
      if (aDeadline !== bDeadline) return aDeadline < bDeadline ? -1 : 1;
      return (prioRank[a.priority] ?? 9) - (prioRank[b.priority] ?? 9);
    })[0] ?? null;

  const weekStart = startOfWeekIso();
  const monthStart = startOfMonthIso();
  const weekMinutes = (sessions ?? []).filter((s) => s.date >= weekStart).reduce((a, s) => a + s.minutes, 0);
  const monthMinutes = (sessions ?? []).filter((s) => s.date >= monthStart).reduce((a, s) => a + s.minutes, 0);
  const totalMinutes = (sessions ?? []).reduce((a, s) => a + s.minutes, 0);

  const currentStage: Stage | undefined =
    (stages ?? []).find((s: Stage) => !s.deadline || s.deadline >= today) ?? (stages ?? [])[0];

  const stageTasks = tasks.filter((t) => t.stage_id === currentStage?.id);
  const stageProgress = stageTasks.length
    ? Math.round((stageTasks.filter((t) => t.status === "completed").length / stageTasks.length) * 100)
    : 0;

  const stageMap = new Map((stages ?? []).map((s: Stage) => [s.id, s]));

  return (
    <div className="flex flex-col gap-6">
      {/* HERO */}
      <div className="hud-panel hud-corners relative overflow-hidden rounded-lg p-6 sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-grid-faint bg-grid opacity-30" />
        <div className="relative flex flex-col gap-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-primary-soft">
                🚀 AI Engineer Mission
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold text-glow text-slate-100 sm:text-4xl">
                Mission Control
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                Welcome back{profile?.name ? `, ${profile.name}` : ""}. Every rep counts toward being interview-ready.
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Countdown label={currentStage?.name ?? "stage deadline"} dateIso={currentStage?.deadline ?? null} />
              {profile?.military_end_date && (
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-500">
                  <CalendarClock className="h-3.5 w-3.5" /> Service ends {profile.military_end_date}
                </div>
              )}
            </div>
          </div>

          <XpBar xp={profile?.xp ?? 0} />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard icon={Target} label="Stage Progress" value={`${stageProgress}%`} accent="ai" sub={currentStage?.name} />
            <StatCard icon={TrendingUp} label="Overall Progress" value={`${overallProgress}%`} accent="primary" sub={`${completedCount}/${tasks.length} tasks`} />
            <StatCard icon={Flame} label="Streak" value={`${profile?.current_streak ?? 0} days`} accent="warning" sub={`Best: ${profile?.longest_streak ?? 0}`} />
            <StatCard icon={Clock} label="This Week" value={formatMinutes(weekMinutes)} accent="ml" sub={`Total: ${formatMinutes(totalMinutes)}`} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <NextMission task={nextMission} stageName={nextMission ? stageMap.get(nextMission.stage_id ?? "")?.name : undefined} />

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Rocket className="h-4 w-4 text-primary-soft" /> Today&apos;s Mission
              </CardTitle>
              <CardDescription>{todaysTasks.length} task{todaysTasks.length === 1 ? "" : "s"} scheduled for today</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-1">
              {todaysTasks.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  Nothing scheduled today. Visit the Roadmap to pull tasks forward, or check the Catch-up Zone.
                </p>
              ) : (
                todaysTasks.map((task) => (
                  <TaskRow key={task.id} task={task} stageName={stageMap.get(task.stage_id ?? "")?.name} />
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>🗺️ Current Stage</CardTitle>
            </CardHeader>
            <CardContent>
              {currentStage ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: currentStage.color }} />
                      <span className="font-display text-lg font-semibold text-slate-100">{currentStage.name}</span>
                    </div>
                    <Badge variant="outline">{stageProgress}% complete</Badge>
                  </div>
                  <Progress value={stageProgress} />
                  <p className="text-sm text-slate-400">{currentStage.description}</p>
                  {currentStage.deadline && (
                    <p className="font-mono text-xs text-slate-500">Deadline: {currentStage.deadline}</p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No stages configured yet.</p>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <div id="timer">
            <StudyTimer missionTitle={nextMission?.title} />
          </div>
          <Card>
            <CardHeader>
              <CardTitle>⏱️ Study Time</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 font-mono text-sm text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-500">This week</span>
                <span>{formatMinutes(weekMinutes)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">This month</span>
                <span>{formatMinutes(monthMinutes)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total</span>
                <span>{formatMinutes(totalMinutes)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
