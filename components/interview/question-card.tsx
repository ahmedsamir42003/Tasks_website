"use client";

import { useState, useTransition } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toaster";
import { upsertInterviewAnswer } from "@/lib/actions";
import { cn } from "@/lib/utils";
import type { InterviewQuestion, UserInterviewAnswer } from "@/lib/types";

const CONFIDENCE_META = [
  { value: 1, label: "Don't know", dot: "🔴", classes: "border-danger/40 bg-danger/10 text-danger" },
  { value: 2, label: "Weak", dot: "🟠", classes: "border-mlops/40 bg-mlops/10 text-mlops" },
  { value: 3, label: "Understand", dot: "🟡", classes: "border-warning/40 bg-warning/10 text-warning" },
  { value: 4, label: "Strong", dot: "🟢", classes: "border-success/40 bg-success/10 text-success" },
  { value: 5, label: "Interview ready", dot: "💎", classes: "border-primary/40 bg-primary/10 text-primary-soft" },
];

const DIFFICULTY_VARIANT: Record<string, "success" | "warning" | "danger"> = {
  easy: "success",
  medium: "warning",
  hard: "danger",
};

export function QuestionCard({
  question,
  answer,
}: {
  question: InterviewQuestion;
  answer?: UserInterviewAnswer;
}) {
  const [expanded, setExpanded] = useState(false);
  const [confidence, setConfidence] = useState(answer?.confidence ?? 0);
  const [myAnswer, setMyAnswer] = useState(answer?.answer ?? "");
  const [notes, setNotes] = useState(answer?.notes ?? "");
  const [showIdeal, setShowIdeal] = useState(false);
  const [pending, startTransition] = useTransition();
  const { toast } = useToast();

  function rate(value: number) {
    setConfidence(value);
    startTransition(async () => {
      await upsertInterviewAnswer({ questionId: question.id, confidence: value, answer: myAnswer, notes });
      toast({ kind: "xp", title: "+5 XP", description: "Confidence logged" });
    });
  }

  function saveAnswer() {
    startTransition(async () => {
      await upsertInterviewAnswer({ questionId: question.id, confidence: confidence || 1, answer: myAnswer, notes });
      toast({ kind: "success", title: "Answer saved" });
    });
  }

  const currentMeta = CONFIDENCE_META.find((c) => c.value === confidence);

  return (
    <div className="hud-panel rounded-lg p-4">
      <button onClick={() => setExpanded((e) => !e)} className="flex w-full items-start justify-between gap-3 text-left">
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <Badge variant={DIFFICULTY_VARIANT[question.difficulty]} className="capitalize">
              {question.difficulty}
            </Badge>
            {question.topic && <Badge variant="outline">{question.topic}</Badge>}
            {currentMeta && (
              <span className={cn("rounded-full border px-2 py-0.5 text-[11px] font-medium", currentMeta.classes)}>
                {currentMeta.dot} {currentMeta.label}
              </span>
            )}
          </div>
          <p className="text-sm font-medium text-slate-200">{question.question}</p>
        </div>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-slate-500 transition-transform", expanded && "rotate-180")} />
      </button>

      {expanded && (
        <div className="mt-4 flex flex-col gap-4 border-t border-base-700/60 pt-4">
          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">Your answer</p>
            <textarea
              value={myAnswer}
              onChange={(e) => setMyAnswer(e.target.value)}
              placeholder="Type your answer as if explaining it out loud..."
              rows={3}
              className="w-full resize-y rounded-md border border-base-600 bg-base-800 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
          </div>

          <div>
            <button onClick={() => setShowIdeal((s) => !s)} className="flex items-center gap-1.5 text-xs font-medium text-primary-soft hover:underline">
              <Sparkles className="h-3.5 w-3.5" /> {showIdeal ? "Hide" : "Show"} ideal answer outline
            </button>
            {showIdeal && question.ideal_answer && (
              <p className="mt-2 rounded-md bg-base-700/40 p-3 text-sm text-slate-300">{question.ideal_answer}</p>
            )}
          </div>

          <div>
            <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">Confidence</p>
            <div className="flex flex-wrap gap-2">
              {CONFIDENCE_META.map((c) => (
                <button
                  key={c.value}
                  disabled={pending}
                  onClick={() => rate(c.value)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-transform hover:scale-105",
                    confidence === c.value ? c.classes : "border-base-600 text-slate-500 hover:text-slate-300"
                  )}
                >
                  {c.dot} {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-end gap-2">
            <div className="flex-1">
              <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">Notes</p>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="Anything to remember for next time..."
                className="w-full resize-y rounded-md border border-base-600 bg-base-800 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>
            <Button size="sm" onClick={saveAnswer} disabled={pending}>
              Save
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
