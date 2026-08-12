import { BarChart3 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  WeeklyHoursChart,
  TasksCompletedChart,
  XpOverTimeChart,
  InterviewScoresChart,
  ConfidenceDonut,
  StageProgressChart,
} from "@/components/charts/analytics-charts";
import type { Stage, Task, StudySession, MockInterview, UserInterviewAnswer } from "@/lib/types";

export const dynamic = "force-dynamic";

function weekLabel(dateStr: string) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function lastNWeekBuckets(n: number) {
  const buckets: { start: Date; label: string }[] = [];
  const now = new Date();
  const day = now.getDay() === 0 ? 7 : now.getDay();
  const thisMonday = new Date(now);
  thisMonday.setDate(now.getDate() - day + 1);
  thisMonday.setHours(0, 0, 0, 0);

  for (let i = n - 1; i >= 0; i--) {
    const start = new Date(thisMonday);
    start.setDate(thisMonday.getDate() - i * 7);
    buckets.push({ start, label: weekLabel(start.toISOString().slice(0, 10)) });
  }
  return buckets;
}

export default async function AnalyticsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: sessions }, { data: tasks }, { data: stages }, { data: mocks }, { data: answers }] = await Promise.all(
    [
      supabase.from("study_sessions").select("*").eq("user_id", user.id),
      supabase.from("tasks").select("*").eq("user_id", user.id),
      supabase.from("stages").select("*").order("order_index"),
      supabase.from("mock_interviews").select("*").eq("user_id", user.id).order("date"),
      supabase.from("user_interview_answers").select("*").eq("user_id", user.id),
    ]
  );

  const buckets = lastNWeekBuckets(8);
  const weeklyHours = buckets.map((b, i) => {
    const end = new Date(b.start);
    end.setDate(end.getDate() + 7);
    const minutes = ((sessions ?? []) as StudySession[])
      .filter((s) => {
        const d = new Date(s.date + "T00:00:00");
        return d >= b.start && d < end;
      })
      .reduce((a, s) => a + s.minutes, 0);
    return { week: b.label, hours: Math.round((minutes / 60) * 10) / 10 };
  });

  const tasksCompleted = ((tasks ?? []) as Task[]).filter((t) => t.completed_at);
  const weeklyTasks = buckets.map((b) => {
    const end = new Date(b.start);
    end.setDate(end.getDate() + 7);
    const count = tasksCompleted.filter((t) => {
      const d = new Date(t.completed_at as string);
      return d >= b.start && d < end;
    }).length;
    return { week: b.label, tasks: count };
  });

  // Approximate cumulative XP over time from completed tasks' xp_reward, ordered by completion date.
  const sortedCompleted = [...tasksCompleted].sort(
    (a, b) => new Date(a.completed_at as string).getTime() - new Date(b.completed_at as string).getTime()
  );
  let running = 0;
  const xpByDate = new Map<string, number>();
  for (const t of sortedCompleted) {
    running += t.xp_reward || 0;
    const dateKey = (t.completed_at as string).slice(0, 10);
    xpByDate.set(dateKey, running);
  }
  const xpSeries = Array.from(xpByDate.entries()).map(([date, xp]) => ({
    date: weekLabel(date),
    xp,
  }));

  const stageProgress = ((stages ?? []) as Stage[]).map((s) => {
    const stageTasks = ((tasks ?? []) as Task[]).filter((t) => t.stage_id === s.id);
    const pct = stageTasks.length
      ? Math.round((stageTasks.filter((t) => t.status === "completed").length / stageTasks.length) * 100)
      : 0;
    return { name: s.name, percent: pct, color: s.color };
  });

  const interviewScores = ((mocks ?? []) as MockInterview[]).map((m) => ({ date: m.date, score: m.score }));

  const confidenceCounts = [0, 0, 0, 0, 0];
  for (const a of (answers ?? []) as UserInterviewAnswer[]) {
    if (a.confidence >= 1 && a.confidence <= 5) confidenceCounts[a.confidence - 1]++;
  }
  const confidenceData = [
    { name: "Don't know", value: confidenceCounts[0] },
    { name: "Weak", value: confidenceCounts[1] },
    { name: "Understand", value: confidenceCounts[2] },
    { name: "Strong", value: confidenceCounts[3] },
    { name: "Interview ready", value: confidenceCounts[4] },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-slate-100">
          <BarChart3 className="h-6 w-6 text-primary-soft" /> Analytics
        </h1>
        <p className="text-sm text-slate-400">Your progress, visualized.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Study hours per week</CardTitle>
          </CardHeader>
          <CardContent>
            <WeeklyHoursChart data={weeklyHours} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Tasks completed per week</CardTitle>
          </CardHeader>
          <CardContent>
            <TasksCompletedChart data={weeklyTasks} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>XP over time</CardTitle>
            <CardDescription>Cumulative XP from completed tasks</CardDescription>
          </CardHeader>
          <CardContent>
            {xpSeries.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">Complete a few tasks to see your XP curve.</p>
            ) : (
              <XpOverTimeChart data={xpSeries} />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Stage progress</CardTitle>
          </CardHeader>
          <CardContent>
            <StageProgressChart data={stageProgress} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Interview scores</CardTitle>
            <CardDescription>Mock interview scores over time</CardDescription>
          </CardHeader>
          <CardContent>
            <InterviewScoresChart data={interviewScores} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Strong vs weak topics</CardTitle>
            <CardDescription>Confidence distribution across rated questions</CardDescription>
          </CardHeader>
          <CardContent>
            <ConfidenceDonut data={confidenceData} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
