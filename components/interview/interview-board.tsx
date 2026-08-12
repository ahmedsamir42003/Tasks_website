"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { QuestionCard } from "./question-card";
import type { InterviewQuestion, UserInterviewAnswer } from "@/lib/types";

const CATEGORY_ICONS: Record<string, string> = {
  "AI Engineer": "🤖",
  "Machine Learning": "🧠",
  "Data Science": "📊",
  "Deep Learning": "🧬",
  RAG: "📚",
  LLM: "🤖",
  MLOps: "🔄",
  SQL: "🗄️",
  AWS: "☁️",
  Python: "🐍",
  "System Design": "🏗️",
  Behavioral: "🎤",
};

export function InterviewBoard({
  questions,
  answersByQuestion,
}: {
  questions: InterviewQuestion[];
  answersByQuestion: Record<string, UserInterviewAnswer>;
}) {
  const categories = useMemo(() => {
    const set = new Set(questions.map((q) => q.category));
    return ["All", "Weak Topics", ...Array.from(set)];
  }, [questions]);

  const [active, setActive] = useState("All");

  const filtered = useMemo(() => {
    if (active === "All") return questions;
    if (active === "Weak Topics") {
      return questions.filter((q) => (answersByQuestion[q.id]?.confidence ?? 0) > 0 && answersByQuestion[q.id]!.confidence <= 2);
    }
    return questions.filter((q) => q.category === active);
  }, [active, questions, answersByQuestion]);

  return (
    <div className="flex flex-col gap-4">
      <div className="scrollbar-thin flex gap-2 overflow-x-auto pb-1">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setActive(c)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              active === c
                ? c === "Weak Topics"
                  ? "border-danger/50 bg-danger/15 text-danger"
                  : "border-primary/50 bg-primary/15 text-primary-soft"
                : "border-base-600 text-slate-400 hover:border-base-500 hover:text-slate-200"
            )}
          >
            {CATEGORY_ICONS[c] ? `${CATEGORY_ICONS[c]} ` : c === "Weak Topics" ? "🔥 " : ""}
            {c}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            {active === "Weak Topics" ? "No weak topics yet — rate some questions to populate this list." : "No questions here."}
          </p>
        ) : (
          filtered.map((q) => <QuestionCard key={q.id} question={q} answer={answersByQuestion[q.id]} />)
        )}
      </div>
    </div>
  );
}
