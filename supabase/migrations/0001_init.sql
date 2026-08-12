-- ============================================================================
-- AI ENGINEER MISSION CONTROL — initial schema
-- Run this once in the Supabase SQL editor (or via `supabase db push`).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- ENUM-ish check constraints are used instead of Postgres enums so values
-- can be extended later without an ALTER TYPE migration.
-- ---------------------------------------------------------------------------

-- =========================== profiles ======================================
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  name text,
  avatar text,
  target_role text default 'AI Engineer',
  start_date date not null default current_date,
  military_end_date date,
  xp integer not null default 0,
  level integer not null default 1,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  last_study_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =========================== stages =========================================
create table if not exists public.stages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  color text not null default '#6C5CE7',
  icon text not null default 'Rocket',
  start_date date,
  deadline date,
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

-- =========================== topics =========================================
create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  stage_id uuid not null references public.stages(id) on delete cascade,
  parent_topic_id uuid references public.topics(id) on delete cascade,
  name text not null,
  description text,
  importance text not null default 'medium' check (importance in ('critical','high','medium','low')),
  status text not null default 'not_started' check (status in ('not_started','learning','review','completed')),
  estimated_hours numeric(5,2),
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_topics_stage on public.topics(stage_id);

-- =========================== tasks ==========================================
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  stage_id uuid references public.stages(id) on delete set null,
  topic_id uuid references public.topics(id) on delete set null,
  title text not null,
  description text,
  task_type text not null default 'study'
    check (task_type in ('study','video','coding','project','review','interview','reading','mock_interview')),
  estimated_minutes integer not null default 30,
  priority text not null default 'medium' check (priority in ('critical','high','medium','low')),
  status text not null default 'not_started'
    check (status in ('not_started','in_progress','completed','skipped','rescheduled')),
  scheduled_date date,
  deadline date,
  completed_at timestamptz,
  xp_reward integer not null default 10,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_tasks_user on public.tasks(user_id);
create index if not exists idx_tasks_scheduled on public.tasks(user_id, scheduled_date);
create index if not exists idx_tasks_status on public.tasks(user_id, status);

-- =========================== study_sessions =================================
create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id uuid references public.tasks(id) on delete set null,
  date date not null default current_date,
  minutes integer not null,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists idx_sessions_user on public.study_sessions(user_id, date);

-- =========================== projects =======================================
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  stage_id uuid references public.stages(id) on delete set null,
  status text not null default 'planning' check (status in ('planning','in_progress','completed','polishing')),
  github_url text,
  demo_url text,
  tech_stack text[],
  architecture text,
  dataset text,
  model text,
  evaluation text,
  deployment text,
  interview_explanation text,
  milestones jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_projects_user on public.projects(user_id);

-- =========================== interview_questions (shared) ===================
create table if not exists public.interview_questions (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  question text not null,
  difficulty text not null default 'medium' check (difficulty in ('easy','medium','hard')),
  ideal_answer text,
  topic text,
  created_at timestamptz not null default now()
);
create index if not exists idx_iq_category on public.interview_questions(category);

-- =========================== user_interview_answers ==========================
create table if not exists public.user_interview_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.interview_questions(id) on delete cascade,
  answer text,
  confidence integer not null default 1 check (confidence between 1 and 5),
  last_reviewed timestamptz,
  next_review date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, question_id)
);
create index if not exists idx_uia_user on public.user_interview_answers(user_id);

-- =========================== mock_interviews =================================
create table if not exists public.mock_interviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null default current_date,
  type text not null default 'ML Theory',
  score numeric(4,1) not null default 0,
  questions_count integer not null default 0,
  weak_areas text[],
  notes text,
  action_items text,
  created_at timestamptz not null default now()
);
create index if not exists idx_mock_user on public.mock_interviews(user_id);

-- =========================== cv_versions ======================================
create table if not exists public.cv_versions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  version_name text not null,
  target_role text,
  content text,
  score integer,
  status text not null default 'draft' check (status in ('draft','active','archived')),
  checklist jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_cv_user on public.cv_versions(user_id);

-- =========================== weak_topics ======================================
create table if not exists public.weak_topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid references public.topics(id) on delete cascade,
  reason text,
  priority text not null default 'medium' check (priority in ('critical','high','medium','low')),
  last_reviewed date,
  next_review date,
  status text not null default 'open' check (status in ('open','improving','resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_weak_user on public.weak_topics(user_id);

-- =========================== achievements (shared) ===========================
create table if not exists public.achievements (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  icon text not null default 'Trophy',
  xp_reward integer not null default 25,
  requirement_type text not null, -- 'streak' | 'tasks_completed' | 'stage_completed' | 'mock_interview' | 'xp'
  requirement_value integer not null default 1
);

-- =========================== user_achievements ================================
create table if not exists public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);

-- ============================================================================
-- updated_at trigger helper
-- ============================================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles','topics','tasks','projects','user_interview_answers','cv_versions','weak_topics']
  loop
    execute format('drop trigger if exists trg_set_updated_at on public.%I;', t);
    execute format('create trigger trg_set_updated_at before update on public.%I for each row execute function public.set_updated_at();', t);
  end loop;
end $$;

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.study_sessions enable row level security;
alter table public.projects enable row level security;
alter table public.user_interview_answers enable row level security;
alter table public.mock_interviews enable row level security;
alter table public.cv_versions enable row level security;
alter table public.weak_topics enable row level security;
alter table public.user_achievements enable row level security;

alter table public.stages enable row level security;
alter table public.topics enable row level security;
alter table public.interview_questions enable row level security;
alter table public.achievements enable row level security;

-- Private tables: owner-only access
do $$
declare
  tbl text;
  tables text[] := array['profiles','tasks','study_sessions','projects',
                          'user_interview_answers','mock_interviews','cv_versions',
                          'weak_topics','user_achievements'];
begin
  foreach tbl in array tables loop
    execute format('drop policy if exists "select_own" on public.%I;', tbl);
    execute format('drop policy if exists "insert_own" on public.%I;', tbl);
    execute format('drop policy if exists "update_own" on public.%I;', tbl);
    execute format('drop policy if exists "delete_own" on public.%I;', tbl);

    execute format('create policy "select_own" on public.%I for select using (auth.uid() = user_id);', tbl);
    execute format('create policy "insert_own" on public.%I for insert with check (auth.uid() = user_id);', tbl);
    execute format('create policy "update_own" on public.%I for update using (auth.uid() = user_id) with check (auth.uid() = user_id);', tbl);
    execute format('create policy "delete_own" on public.%I for delete using (auth.uid() = user_id);', tbl);
  end loop;
end $$;

-- profiles is keyed differently (id vs user_id) for select/insert/update above using user_id column directly, which exists on profiles too, so the loop above works unmodified.

-- Shared/public read-only reference tables: everyone signed in can read,
-- nobody can write from the client (writes happen via migrations/seed or service role).
drop policy if exists "read_all" on public.stages;
create policy "read_all" on public.stages for select using (auth.role() = 'authenticated' or auth.role() = 'anon');

drop policy if exists "read_all" on public.topics;
create policy "read_all" on public.topics for select using (auth.role() = 'authenticated' or auth.role() = 'anon');

drop policy if exists "read_all" on public.interview_questions;
create policy "read_all" on public.interview_questions for select using (auth.role() = 'authenticated' or auth.role() = 'anon');

drop policy if exists "read_all" on public.achievements;
create policy "read_all" on public.achievements for select using (auth.role() = 'authenticated' or auth.role() = 'anon');

-- ============================================================================
-- Auto-create a profile (and bootstrap starter tasks) when a user signs up
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_stage record;
  v_topic record;
  v_day date;
  v_end date;
  v_stage1_id uuid;
begin
  insert into public.profiles (user_id, name, start_date, military_end_date)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)), current_date, null);

  -- Grab stage 1 (RAG Foundations) to generate a daily study plan
  select id, deadline into v_stage1_id, v_end from public.stages where order_index = 1 limit 1;

  if v_stage1_id is not null then
    v_day := current_date;
    if v_end is null then v_end := current_date + interval '20 days'; end if;

    while v_day <= v_end loop
      insert into public.tasks (user_id, stage_id, title, description, task_type, estimated_minutes, priority, scheduled_date, deadline, xp_reward)
      values
        (new.id, v_stage1_id, 'Watch RAG playlist (2h block)', 'Abu Baker RAG playlist — continue from where you left off.', 'video', 120, 'critical', v_day, v_end, 20),
        (new.id, v_stage1_id, 'Watch one additional RAG video', 'Supplementary video from the second playlist.', 'video', 30, 'high', v_day, v_end, 10),
        (new.id, v_stage1_id, 'Take notes', 'Summarize today''s concepts in your own words.', 'study', 20, 'medium', v_day, v_end, 10),
        (new.id, v_stage1_id, 'Implement something', 'Turn today''s concept into a small working code snippet.', 'coding', 45, 'high', v_day, v_end, 20),
        (new.id, v_stage1_id, 'Work on RAG project', 'Advance the RAG project by one concrete step.', 'project', 45, 'critical', v_day, v_end, 20);
      v_day := v_day + interval '1 day';
    end loop;
  end if;

  -- One study task per topic for stages 2-4 so the roadmap isn't empty,
  -- spread across each stage's window, scheduled after stage 1 ends.
  for v_stage in select * from public.stages where order_index in (2,3,4) order by order_index loop
    for v_topic in select * from public.topics where stage_id = v_stage.id order by order_index loop
      insert into public.tasks (user_id, stage_id, topic_id, title, description, task_type, estimated_minutes, priority, scheduled_date, deadline, xp_reward)
      values (
        new.id, v_stage.id, v_topic.id,
        'Study: ' || v_topic.name,
        v_topic.description,
        'study',
        coalesce((v_topic.estimated_hours * 60)::int, 45),
        v_topic.importance,
        null,
        v_stage.deadline,
        case v_topic.importance when 'critical' then 20 when 'high' then 15 else 10 end
      );
    end loop;
  end loop;

  -- Starter RAG project with the requested milestone checklist
  insert into public.projects (user_id, name, description, stage_id, status, tech_stack, milestones)
  values (
    new.id, 'RAG Project', 'End-to-end retrieval-augmented generation system built during Stage 1.',
    v_stage1_id, 'planning', array['Python','LangChain/LlamaIndex','Vector DB','FastAPI'],
    '[
      {"label":"Project setup","done":false},
      {"label":"Data ingestion","done":false},
      {"label":"Chunking","done":false},
      {"label":"Embeddings","done":false},
      {"label":"Vector DB","done":false},
      {"label":"Retrieval","done":false},
      {"label":"Generation","done":false},
      {"label":"Evaluation","done":false},
      {"label":"UI/API","done":false},
      {"label":"Deployment","done":false},
      {"label":"README","done":false}
    ]'::jsonb
  );

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
