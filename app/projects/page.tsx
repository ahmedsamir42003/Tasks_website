import { FolderGit2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ProjectCard } from "@/components/projects/project-card";
import { NewProjectForm } from "@/components/projects/new-project-form";
import type { Project } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-slate-100">
            <FolderGit2 className="h-6 w-6 text-primary-soft" /> Project Portfolio
          </h1>
          <p className="text-sm text-slate-400">Every project you can defend in an interview.</p>
        </div>
        <NewProjectForm />
      </div>

      {!projects || projects.length === 0 ? (
        <div className="hud-panel rounded-lg p-10 text-center">
          <p className="font-display text-lg text-slate-200">No projects yet</p>
          <p className="mt-1 text-sm text-slate-500">Create your first project — the RAG project is a great start.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(projects as Project[]).map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      )}
    </div>
  );
}
