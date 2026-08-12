"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { computeStreak, levelForXp, xpForTask } from "@/lib/xp";
import { todayIso } from "@/lib/utils";

async function getUserOrThrow() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");
  return { supabase, user };
}

async function awardXpAndStreak(xp: number) {
  const { supabase, user } = await getUserOrThrow();
  const { data: profile } = await supabase
    .from("profiles")
    .select("xp, current_streak, longest_streak, last_study_date")
    .eq("user_id", user.id)
    .single();
  if (!profile) return null;

  const today = todayIso();
  const newXp = (profile.xp ?? 0) + xp;
  const newStreak = computeStreak(profile.last_study_date, today, profile.current_streak ?? 0);
  const newLongest = Math.max(profile.longest_streak ?? 0, newStreak);
  const newLevel = levelForXp(newXp);

  await supabase
    .from("profiles")
    .update({
      xp: newXp,
      level: newLevel,
      current_streak: newStreak,
      longest_streak: newLongest,
      last_study_date: today,
    })
    .eq("user_id", user.id);

  await checkAchievements(user.id, { xp: newXp, streak: newStreak, level: newLevel });

  return { newXp, newStreak, newLevel };
}

async function checkAchievements(
  userId: string,
  ctx: { xp: number; streak: number; level: number }
) {
  const supabase = createClient();
  const { data: achievements } = await supabase.from("achievements").select("*");
  const { data: unlocked } = await supabase
    .from("user_achievements")
    .select("achievement_id")
    .eq("user_id", userId);
  const unlockedIds = new Set((unlocked ?? []).map((u: any) => u.achievement_id));

  for (const a of achievements ?? []) {
    if (unlockedIds.has(a.id)) continue;
    let met = false;
    if (a.requirement_type === "streak" && ctx.streak >= a.requirement_value) met = true;
    if (a.requirement_type === "level" && ctx.level >= a.requirement_value) met = true;
    if (a.requirement_type === "xp" && ctx.xp >= a.requirement_value) met = true;
    if (met) {
      await supabase.from("user_achievements").insert({ user_id: userId, achievement_id: a.id });
    }
  }
}

// ------------------------------- TASKS -------------------------------------

export async function completeTask(taskId: string) {
  const { supabase, user } = await getUserOrThrow();
  const { data: task } = await supabase.from("tasks").select("*").eq("id", taskId).single();
  if (!task || task.user_id !== user.id) throw new Error("Task not found");
  if (task.status === "completed") return { ok: true, alreadyDone: true, xp: 0 };

  await supabase
    .from("tasks")
    .update({ status: "completed", completed_at: new Date().toISOString() })
    .eq("id", taskId);

  await supabase.from("study_sessions").insert({
    user_id: user.id,
    task_id: taskId,
    date: todayIso(),
    minutes: task.estimated_minutes,
  });

  const xp = task.xp_reward || xpForTask(task.task_type);
  const result = await awardXpAndStreak(xp);

  revalidatePath("/dashboard");
  revalidatePath("/roadmap");
  revalidatePath("/analytics");
  return { ok: true, xp, ...result };
}

export async function uncompleteTask(taskId: string) {
  const { supabase, user } = await getUserOrThrow();
  const { data: task } = await supabase.from("tasks").select("*").eq("id", taskId).single();
  if (!task || task.user_id !== user.id) throw new Error("Task not found");
  if (task.status !== "completed") return { ok: true };

  await supabase.from("tasks").update({ status: "not_started", completed_at: null }).eq("id", taskId);
  await supabase.from("study_sessions").delete().eq("task_id", taskId).eq("user_id", user.id);

  const { data: profile } = await supabase.from("profiles").select("xp").eq("user_id", user.id).single();
  if (profile) {
    const newXp = Math.max(0, (profile.xp ?? 0) - (task.xp_reward || 10));
    await supabase
      .from("profiles")
      .update({ xp: newXp, level: levelForXp(newXp) })
      .eq("user_id", user.id);
  }

  revalidatePath("/dashboard");
  revalidatePath("/roadmap");
  return { ok: true };
}

export async function rescheduleTask(taskId: string, newDate: string) {
  const { supabase, user } = await getUserOrThrow();
  await supabase
    .from("tasks")
    .update({ scheduled_date: newDate, status: "rescheduled" })
    .eq("id", taskId)
    .eq("user_id", user.id);
  revalidatePath("/dashboard");
  revalidatePath("/catch-up");
}

export async function createTask(input: {
  title: string;
  description?: string;
  task_type: string;
  estimated_minutes: number;
  priority: string;
  scheduled_date?: string | null;
  stage_id?: string | null;
  topic_id?: string | null;
  xp_reward?: number;
}) {
  const { supabase, user } = await getUserOrThrow();
  await supabase.from("tasks").insert({
    user_id: user.id,
    title: input.title,
    description: input.description ?? null,
    task_type: input.task_type,
    estimated_minutes: input.estimated_minutes,
    priority: input.priority,
    scheduled_date: input.scheduled_date ?? todayIso(),
    stage_id: input.stage_id ?? null,
    topic_id: input.topic_id ?? null,
    xp_reward: input.xp_reward ?? xpForTask(input.task_type),
  });
  revalidatePath("/dashboard");
  revalidatePath("/roadmap");
}

export async function deleteTask(taskId: string) {
  const { supabase, user } = await getUserOrThrow();
  await supabase.from("tasks").delete().eq("id", taskId).eq("user_id", user.id);
  revalidatePath("/dashboard");
  revalidatePath("/catch-up");
}

// ---------------------------- STUDY TIMER -----------------------------------

export async function logPomodoroSession(minutes: number, notes?: string) {
  const { supabase, user } = await getUserOrThrow();
  await supabase.from("study_sessions").insert({
    user_id: user.id,
    date: todayIso(),
    minutes,
    notes: notes ?? null,
  });
  const xp = Math.max(5, Math.round(minutes / 5));
  const result = await awardXpAndStreak(xp);
  revalidatePath("/dashboard");
  revalidatePath("/analytics");
  return { ok: true, xp, ...result };
}

// ---------------------------- TOPICS -----------------------------------------

export async function updateTopicStatus(topicId: string, status: string) {
  const supabase = createClient();
  await supabase.from("topics").update({ status }).eq("id", topicId);
  revalidatePath("/roadmap");
}

export async function createTopic(input: {
  stage_id: string;
  name: string;
  description?: string;
  importance?: string;
  estimated_hours?: number;
}) {
  const supabase = createClient();
  await supabase.from("topics").insert({
    stage_id: input.stage_id,
    name: input.name,
    description: input.description ?? null,
    importance: input.importance ?? "medium",
    estimated_hours: input.estimated_hours ?? 1,
  });
  revalidatePath("/roadmap");
}

export async function deleteTopic(topicId: string) {
  const supabase = createClient();
  await supabase.from("topics").delete().eq("id", topicId);
  revalidatePath("/roadmap");
}

// ---------------------------- PROJECTS ----------------------------------------

export async function toggleProjectMilestone(projectId: string, index: number) {
  const { supabase, user } = await getUserOrThrow();
  const { data: project } = await supabase.from("projects").select("*").eq("id", projectId).single();
  if (!project || project.user_id !== user.id) throw new Error("Project not found");

  const milestones = [...(project.milestones ?? [])];
  if (!milestones[index]) return;
  const wasDone = milestones[index].done;
  milestones[index] = { ...milestones[index], done: !wasDone };

  await supabase.from("projects").update({ milestones }).eq("id", projectId);

  if (!wasDone) {
    await awardXpAndStreak(20);
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/projects");
}

export async function updateProject(projectId: string, fields: Record<string, unknown>) {
  const { supabase, user } = await getUserOrThrow();
  await supabase.from("projects").update(fields).eq("id", projectId).eq("user_id", user.id);
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/projects");
}

export async function createProject(input: {
  name: string;
  description?: string;
  stage_id?: string | null;
  tech_stack?: string[];
}) {
  const { supabase, user } = await getUserOrThrow();
  await supabase.from("projects").insert({
    user_id: user.id,
    name: input.name,
    description: input.description ?? null,
    stage_id: input.stage_id ?? null,
    tech_stack: input.tech_stack ?? [],
    milestones: [
      { label: "Project setup", done: false },
      { label: "Core implementation", done: false },
      { label: "Evaluation", done: false },
      { label: "Deployment", done: false },
      { label: "README", done: false },
    ],
  });
  revalidatePath("/projects");
}

// ---------------------------- INTERVIEW QUESTIONS ------------------------------

const REVIEW_INTERVALS: Record<number, number> = { 1: 1, 2: 2, 3: 4, 4: 9, 5: 21 };

export async function upsertInterviewAnswer(input: {
  questionId: string;
  answer?: string;
  confidence: number;
  notes?: string;
}) {
  const { supabase, user } = await getUserOrThrow();
  const days = REVIEW_INTERVALS[input.confidence] ?? 3;
  const nextReview = new Date();
  nextReview.setDate(nextReview.getDate() + days);

  await supabase.from("user_interview_answers").upsert(
    {
      user_id: user.id,
      question_id: input.questionId,
      answer: input.answer ?? null,
      confidence: input.confidence,
      notes: input.notes ?? null,
      last_reviewed: new Date().toISOString(),
      next_review: nextReview.toISOString().slice(0, 10),
    },
    { onConflict: "user_id,question_id" }
  );

  await awardXpAndStreak(5);
  revalidatePath("/interview");
}

// ---------------------------- MOCK INTERVIEWS ----------------------------------

export async function addMockInterview(input: {
  type: string;
  score: number;
  questions_count: number;
  weak_areas?: string[];
  notes?: string;
  action_items?: string;
}) {
  const { supabase, user } = await getUserOrThrow();
  await supabase.from("mock_interviews").insert({
    user_id: user.id,
    date: todayIso(),
    type: input.type,
    score: input.score,
    questions_count: input.questions_count,
    weak_areas: input.weak_areas ?? [],
    notes: input.notes ?? null,
    action_items: input.action_items ?? null,
  });
  await awardXpAndStreak(50);
  revalidatePath("/interview");
  revalidatePath("/analytics");
}

// ---------------------------- CV --------------------------------------------

export async function upsertCvVersion(input: {
  id?: string;
  version_name: string;
  target_role?: string;
  content?: string;
  score?: number;
  status?: string;
  checklist?: Record<string, boolean>;
}) {
  const { supabase, user } = await getUserOrThrow();
  if (input.id) {
    await supabase
      .from("cv_versions")
      .update({
        version_name: input.version_name,
        target_role: input.target_role,
        content: input.content,
        score: input.score,
        status: input.status,
        checklist: input.checklist,
      })
      .eq("id", input.id)
      .eq("user_id", user.id);
  } else {
    await supabase.from("cv_versions").insert({
      user_id: user.id,
      version_name: input.version_name,
      target_role: input.target_role ?? "AI Engineer",
      content: input.content ?? "",
      status: input.status ?? "draft",
      checklist: input.checklist ?? {},
    });
  }
  revalidatePath("/cv");
}

// ---------------------------- PROFILE -------------------------------------------

export async function updateProfile(fields: Record<string, unknown>) {
  const { supabase, user } = await getUserOrThrow();
  await supabase.from("profiles").update(fields).eq("user_id", user.id);
  revalidatePath("/profile");
  revalidatePath("/dashboard");
}
