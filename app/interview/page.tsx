import { Mic } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { InterviewBoard } from "@/components/interview/interview-board";
import { MockInterviewForm } from "@/components/interview/mock-interview-form";
import type { InterviewQuestion, UserInterviewAnswer, MockInterview } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function InterviewPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: questions }, { data: answers }, { data: mocks }] = await Promise.all([
    supabase.from("interview_questions").select("*").order("category"),
    supabase.from("user_interview_answers").select("*").eq("user_id", user.id),
    supabase.from("mock_interviews").select("*").eq("user_id", user.id).order("date", { ascending: false }).limit(10),
  ]);

  const answersByQuestion: Record<string, UserInterviewAnswer> = {};
  for (const a of (answers ?? []) as UserInterviewAnswer[]) {
    answersByQuestion[a.question_id] = a;
  }

  const total = (questions ?? []).length;
  const readyCount = Object.values(answersByQuestion).filter((a) => a.confidence === 5).length;
  const weakCount = Object.values(answersByQuestion).filter((a) => a.confidence > 0 && a.confidence <= 2).length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-slate-100">
          <Mic className="h-6 w-6 text-interview" /> Interview War Room
        </h1>
        <p className="text-sm text-slate-400">Rate your confidence, track weak spots, and log mock interviews.</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="hud-panel rounded-lg p-4 text-center">
          <p className="font-mono text-2xl font-bold text-slate-100">{total}</p>
          <p className="text-xs text-slate-500">Total questions</p>
        </div>
        <div className="hud-panel rounded-lg p-4 text-center">
          <p className="font-mono text-2xl font-bold text-primary-soft">💎 {readyCount}</p>
          <p className="text-xs text-slate-500">Interview ready</p>
        </div>
        <div className="hud-panel rounded-lg p-4 text-center">
          <p className="font-mono text-2xl font-bold text-danger">🔥 {weakCount}</p>
          <p className="text-xs text-slate-500">Weak topics</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Question bank</CardTitle>
          <CardDescription>Tap a question to expand, write your answer, and rate your confidence.</CardDescription>
        </CardHeader>
        <CardContent>
          <InterviewBoard questions={(questions ?? []) as InterviewQuestion[]} answersByQuestion={answersByQuestion} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Mock interviews</CardTitle>
            <CardDescription>Your last 10 sessions.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <MockInterviewForm />
          {(mocks ?? []).length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-500">No mock interviews logged yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {(mocks as MockInterview[]).map((m) => (
                <div key={m.id} className="flex flex-wrap items-center gap-3 rounded-md border border-base-700/60 px-3 py-2.5">
                  <Badge variant="interview">{m.type}</Badge>
                  <span className="font-mono text-sm text-slate-200">{m.score}/10</span>
                  <span className="text-xs text-slate-500">{m.questions_count} questions</span>
                  <span className="text-xs text-slate-500">{m.date}</span>
                  {m.weak_areas && m.weak_areas.length > 0 && (
                    <span className="text-xs text-slate-500">Weak: {m.weak_areas.join(", ")}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
