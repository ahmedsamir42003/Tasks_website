export const LEVEL_TITLES = [
  "Recruit",
  "Beginner",
  "Learner",
  "Builder",
  "ML Practitioner",
  "AI Engineer",
  "LLM Engineer",
  "MLOps Engineer",
  "Interview Ready",
] as const;

// XP required cumulatively to REACH each level (index = level).
// Level 1 starts at 0 XP; each subsequent level needs progressively more.
const LEVEL_THRESHOLDS = [0, 0, 250, 600, 1100, 1800, 2700, 3800, 5100];

export const XP_REWARDS = {
  study: 10,
  video: 10,
  coding: 20,
  project: 50,
  review: 10,
  interview: 15,
  reading: 10,
  mock_interview: 50,
  stage_complete: 200,
} as const;

export function levelForXp(xp: number): number {
  let level = 1;
  for (let i = 1; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) level = i;
  }
  return Math.min(level, LEVEL_THRESHOLDS.length - 1);
}

export function levelTitle(level: number): string {
  return LEVEL_TITLES[Math.min(level, LEVEL_TITLES.length - 1)] ?? "Recruit";
}

export function xpProgress(xp: number) {
  const level = levelForXp(xp);
  const isMax = level >= LEVEL_THRESHOLDS.length - 1;
  const floor = LEVEL_THRESHOLDS[level];
  const ceil = isMax ? floor : LEVEL_THRESHOLDS[level + 1];
  const span = Math.max(ceil - floor, 1);
  const into = xp - floor;
  return {
    level,
    title: levelTitle(level),
    xpIntoLevel: into,
    xpForNextLevel: span,
    percent: isMax ? 100 : Math.min(100, Math.round((into / span) * 100)),
    isMax,
  };
}

export function xpForTask(taskType: keyof typeof XP_REWARDS | string, fallback = 10): number {
  return (XP_REWARDS as Record<string, number>)[taskType] ?? fallback;
}

/** Given the last study date (YYYY-MM-DD) and today, returns the new streak count. */
export function computeStreak(lastStudyDate: string | null, todayIso: string, currentStreak: number): number {
  if (!lastStudyDate) return 1;
  if (lastStudyDate === todayIso) return currentStreak || 1;

  const last = new Date(lastStudyDate + "T00:00:00");
  const today = new Date(todayIso + "T00:00:00");
  const diffDays = Math.round((today.getTime() - last.getTime()) / 86400000);

  if (diffDays === 1) return (currentStreak || 0) + 1;
  return 1; // streak broken, restart
}

export function daysUntil(dateIso: string | null): number | null {
  if (!dateIso) return null;
  const target = new Date(dateIso + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / 86400000);
}

export type DeadlineUrgency = "safe" | "soon" | "urgent" | "today" | "overdue";

export function deadlineUrgency(daysLeft: number | null): DeadlineUrgency {
  if (daysLeft === null) return "safe";
  if (daysLeft < 0) return "overdue";
  if (daysLeft === 0) return "today";
  if (daysLeft <= 3) return "urgent";
  if (daysLeft <= 7) return "soon";
  return "safe";
}

export const URGENCY_STYLES: Record<DeadlineUrgency, { label: string; dot: string; text: string }> = {
  safe: { label: "On track", dot: "bg-success", text: "text-success" },
  soon: { label: "Coming up", dot: "bg-warning", text: "text-warning" },
  urgent: { label: "Urgent", dot: "bg-mlops", text: "text-mlops" },
  today: { label: "Due today", dot: "bg-danger", text: "text-danger" },
  overdue: { label: "Overdue", dot: "bg-slate-500", text: "text-slate-400" },
};
