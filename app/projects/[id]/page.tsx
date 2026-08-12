import { notFound } from "next/navigation";
import { Github, ExternalLink, FolderGit2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MilestoneList } from "@/components/projects/milestone-list";
import { ProjectEditor } from "@/components/projects/project-editor";
import type { Project } from "@/lib/types";

export const dynamic = "force-dynamic";

const PREP_QUESTIONS = [
  "Explain this project in 2 minutes",
  "Explain the architecture",
  "Why did you choose this technology?",
  "What went wrong?",
  "How did you solve it?",
  "How would you scale it?",
  "How would you improve it?",
];

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single();

  if (!project) notFound();
  const p = project as Project;
  const milestones = p.milestones ?? [];
  const done = milestones.filter((m) => m.done).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="hud-panel rounded-lg p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-md bg-primary/15 text-primary-soft">
              <FolderGit2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-100">{p.name}</h1>
              {p.description && <p className="text-sm text-slate-400">{p.description}</p>}
            </div>
          </div>
          <Badge variant="outline" className="capitalize">
            {p.status.replace("_", " ")}
          </Badge>
        </div>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          {p.github_url && (
            <a href={p.github_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary-soft hover:underline">
              <Github className="h-4 w-4" /> Repository
            </a>
          )}
          {p.demo_url && (
            <a href={p.demo_url} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-primary-soft hover:underline">
              <ExternalLink className="h-4 w-4" /> Live demo
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Milestones</CardTitle>
            <CardDescription>
              {done}/{milestones.length} complete
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MilestoneList projectId={p.id} milestones={milestones} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Project details</CardTitle>
            <CardDescription>Architecture, dataset, evaluation, deployment, and your interview pitch.</CardDescription>
          </CardHeader>
          <CardContent>
            <ProjectEditor project={p} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>🎤 Interview prep for this project</CardTitle>
          <CardDescription>Be ready to answer each of these without notes.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {PREP_QUESTIONS.map((q) => (
              <li key={q} className="rounded-md border border-base-700/60 px-3 py-2 text-sm text-slate-300">
                {q}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
