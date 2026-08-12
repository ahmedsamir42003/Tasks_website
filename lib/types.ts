// Hand-written domain types matching supabase/migrations/0001_init.sql.
// (A full generated Database type can be produced later with:
//   npx supabase gen types typescript --project-id <id> > lib/database.types.ts
//  This hand-written version is intentionally loose so the app compiles
//  and works immediately without that extra step.)

export type Importance = "critical" | "high" | "medium" | "low";
export type TopicStatus = "not_started" | "learning" | "review" | "completed";
export type TaskType =
  | "study"
  | "video"
  | "coding"
  | "project"
  | "review"
  | "interview"
  | "reading"
  | "mock_interview";
export type TaskStatus = "not_started" | "in_progress" | "completed" | "skipped" | "rescheduled";
export type Confidence = 1 | 2 | 3 | 4 | 5;

export interface Profile {
  id: string;
  user_id: string;
  name: string | null;
  avatar: string | null;
  target_role: string | null;
  start_date: string;
  military_end_date: string | null;
  xp: number;
  level: number;
  current_streak: number;
  longest_streak: number;
  last_study_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Stage {
  id: string;
  name: string;
  description: string | null;
  color: string;
  icon: string;
  start_date: string | null;
  deadline: string | null;
  order_index: number;
  created_at: string;
}

export interface Topic {
  id: string;
  stage_id: string;
  parent_topic_id: string | null;
  name: string;
  description: string | null;
  importance: Importance;
  status: TopicStatus;
  estimated_hours: number | null;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  stage_id: string | null;
  topic_id: string | null;
  title: string;
  description: string | null;
  task_type: TaskType;
  estimated_minutes: number;
  priority: Importance;
  status: TaskStatus;
  scheduled_date: string | null;
  deadline: string | null;
  completed_at: string | null;
  xp_reward: number;
  created_at: string;
  updated_at: string;
}

export interface StudySession {
  id: string;
  user_id: string;
  task_id: string | null;
  date: string;
  minutes: number;
  notes: string | null;
  created_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  stage_id: string | null;
  status: "planning" | "in_progress" | "completed" | "polishing";
  github_url: string | null;
  demo_url: string | null;
  tech_stack: string[] | null;
  architecture: string | null;
  dataset: string | null;
  model: string | null;
  evaluation: string | null;
  deployment: string | null;
  interview_explanation: string | null;
  milestones: { label: string; done: boolean }[] | null;
  created_at: string;
  updated_at: string;
}

export interface InterviewQuestion {
  id: string;
  category: string;
  question: string;
  difficulty: "easy" | "medium" | "hard";
  ideal_answer: string | null;
  topic: string | null;
  created_at: string;
}

export interface UserInterviewAnswer {
  id: string;
  user_id: string;
  question_id: string;
  answer: string | null;
  confidence: Confidence;
  last_reviewed: string | null;
  next_review: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface MockInterview {
  id: string;
  user_id: string;
  date: string;
  type: string;
  score: number;
  questions_count: number;
  weak_areas: string[] | null;
  notes: string | null;
  action_items: string | null;
  created_at: string;
}

export interface CvVersion {
  id: string;
  user_id: string;
  version_name: string;
  target_role: string | null;
  content: string | null;
  score: number | null;
  status: "draft" | "active" | "archived";
  checklist: Record<string, boolean> | null;
  created_at: string;
  updated_at: string;
}

export interface WeakTopic {
  id: string;
  user_id: string;
  topic_id: string | null;
  reason: string | null;
  priority: Importance;
  last_reviewed: string | null;
  next_review: string | null;
  status: "open" | "improving" | "resolved";
  created_at: string;
  updated_at: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string | null;
  icon: string;
  xp_reward: number;
  requirement_type: string;
  requirement_value: number;
}

export interface UserAchievement {
  id: string;
  user_id: string;
  achievement_id: string;
  unlocked_at: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Database = any;
