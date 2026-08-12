# 🚀 AI Engineer Mission Control

A gamified interview-prep command center: leveling system, daily missions, a RAG project tracker,
an interview question bank with spaced review, analytics, and a CV tracker — all backed by
Supabase Postgres so your progress survives browsers, devices, and redeploys.

Built with Next.js 14 (App Router) + TypeScript + Tailwind + shadcn-style components + Supabase
(Postgres, Auth, Row Level Security) + Recharts.

---

## 1. How the data model works

- **Shared/reference tables** (`stages`, `topics`, `interview_questions`, `achievements`) are the
  same for every user and are populated once via `supabase/seed.sql`.
- **Personal tables** (`profiles`, `tasks`, `study_sessions`, `projects`,
  `user_interview_answers`, `mock_interviews`, `cv_versions`, `weak_topics`,
  `user_achievements`) are private per user and protected by Row Level Security — a user can only
  ever read/write their own rows.
- The moment someone signs up, a Postgres trigger (`handle_new_user`, defined in
  `supabase/migrations/0001_init.sql`) automatically:
  1. creates their `profiles` row,
  2. generates a daily task plan for Stage 1 (RAG Foundations) from today through the stage
     deadline,
  3. generates one study task per topic for Stages 2–4,
  4. creates a starter "RAG Project" with the milestone checklist from the spec.

  That's what makes the curriculum "pre-populated" without hardcoding anything on the frontend —
  everything really lives in Postgres and is fully editable afterward.

Nothing is stored in `localStorage`/`sessionStorage`. Every mutation (completing a task, running a
Pomodoro session, rating an interview question, ticking a project milestone) goes through a Next.js
Server Action in `lib/actions.ts`, which writes to Supabase and re-renders the affected pages.

---

## 2. Local setup

### Prerequisites
- Node.js 18+
- A free [Supabase](https://supabase.com) account
- A [Vercel](https://vercel.com) account (for hosting — see Part 3)

### Step 1 — Create the Supabase project
1. Go to [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**.
2. Pick any name/region and a database password (save it somewhere).
3. Wait ~2 minutes for provisioning.

### Step 2 — Run the database migration
1. In your Supabase project, open **SQL Editor** → **New query**.
2. Paste the entire contents of `supabase/migrations/0001_init.sql` and click **Run**.
3. Open a new query, paste the entire contents of `supabase/seed.sql`, and click **Run**.
   (This seeds stages, topics, achievements, and the interview question bank. Safe to re-run —
   it only touches shared tables, never your personal data.)

### Step 3 — Get your API keys
In Supabase: **Project Settings → API**. You need:
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Step 4 — Configure environment variables
```bash
cp .env.example .env.local
```
Fill in the two values from Step 3.

### Step 5 — Install and run
```bash
npm install
npm run dev
```
Visit `http://localhost:3000`, click **Create an account**, confirm your email (Supabase sends a
confirmation link by default), log in, and your curriculum will already be there.

> **Turning off email confirmation (optional, for faster local testing):** Supabase dashboard →
> Authentication → Providers → Email → toggle off "Confirm email". Not recommended for production.

---

## 3. Deploying to Vercel (production hosting)

1. **Push this project to a GitHub repo.**
   ```bash
   git init
   git add .
   git commit -m "AI Engineer Mission Control"
   git branch -M main
   git remote add origin https://github.com/<you>/mission-control.git
   git push -u origin main
   ```

2. **Import the repo into Vercel.**
   - Go to [vercel.com/new](https://vercel.com/new) and select your GitHub repo.
   - Framework preset: Vercel auto-detects **Next.js** — leave build settings as default
     (`next build`).

3. **Add environment variables in Vercel.**
   - In the import screen (or later under **Project Settings → Environment Variables**), add:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Use the same values from Supabase **Project Settings → API**. Apply to Production, Preview,
     and Development.

4. **Deploy.** Click **Deploy** — Vercel builds and gives you a live URL
   (e.g. `mission-control.vercel.app`).

5. **Point Supabase auth at your live URL** (important, or email confirmation links will redirect
   to `localhost`):
   - Supabase dashboard → **Authentication → URL Configuration**
   - Set **Site URL** to your Vercel URL (e.g. `https://mission-control.vercel.app`)
   - Add `https://mission-control.vercel.app/**` to **Redirect URLs**.

6. **Done.** Every future `git push` to `main` auto-deploys. Your data lives in Supabase, so it
   persists across every redeploy, browser, and device — log in from your phone and you'll see the
   same progress.

### Optional: custom domain
Vercel → your project → **Settings → Domains** → add your domain and follow the DNS instructions.

---

## 4. Project structure

```
app/                  Next.js App Router pages (dashboard, roadmap, stages/[id],
                       projects, interview, analytics, cv, profile, catch-up, auth)
components/
  ui/                 shadcn-style primitives (button, card, badge, progress, input, checkbox...)
  layout/             sidebar, bottom nav, auth shell, app chrome
  dashboard/          stat cards, XP bar, countdown, task row, study timer, next-mission
  stages/             topic row, add-topic form
  projects/           project card, milestone list, project editor, new-project form
  interview/          question card, interview board, mock interview form
  charts/             recharts wrappers for the analytics page
  cv/                 CV version editor
  profile/            profile form, achievement badge
lib/
  actions.ts          all Server Actions — the single place where mutations happen
  xp.ts               leveling curve, streak logic, deadline urgency
  types.ts            TypeScript types matching the database schema
  supabase/           browser / server / middleware Supabase clients
supabase/
  migrations/0001_init.sql   full schema + RLS policies + auto-bootstrap trigger
  seed.sql                   stages, topics, achievements, interview questions
middleware.ts         protects all routes except /login and /signup
```

---

## 5. What's implemented vs. what's a good next step

**Fully working:** auth (signup/login/logout + email confirmation), auto-generated curriculum on
signup, task completion with XP/streak/leveling, Pomodoro study timer that logs real sessions,
roadmap with 5 stages, per-stage topic tracking (add/edit status/delete), catch-up zone for missed
tasks, project portfolio with milestones and interview-prep fields, interview question bank with
confidence ratings and spaced-review dates, weak-topics filter, mock interview logging, analytics
charts (study hours, tasks/week, XP over time, stage progress, interview scores, confidence
distribution), CV version tracker with an ATS-style checklist, achievements that unlock
automatically, mobile bottom nav + desktop sidebar, toasts, and confetti on completions.

**Good next additions** if you want to keep extending it: editing/rescheduling individual tasks
from the Roadmap (currently done via the Catch-up Zone and dashboard checkboxes), a stage-completion
celebration modal, richer LLM-book chapter tracking fields (read/code/experiment as separate
checkboxes per chapter), and a password-reset flow (Supabase supports it out of the box via
`supabase.auth.resetPasswordForEmail`, just needs a form).
