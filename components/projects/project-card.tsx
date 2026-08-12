import Link from "next/link";
import { Github, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Project } from "@/lib/types";

const STATUS_VARIANT: Record<string, "default" | "warning" | "success" | "outline"> = {
  planning: "outline",
  in_progress: "warning",
  completed: "success",
  polishing: "default",
};

export function ProjectCard({ project }: { project: Project }) {
  const milestones = project.milestones ?? [];
  const done = milestones.filter((m) => m.done).length;
  const pct = milestones.length ? Math.round((done / milestones.length) * 100) : 0;

  return (
    <Link href={`/projects/${project.id}`} className="hud-panel block rounded-lg p-5 transition-colors hover:border-primary/50">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-display text-lg font-semibold text-slate-100">{project.name}</h3>
        <Badge variant={STATUS_VARIANT[project.status] ?? "outline"} className="capitalize shrink-0">
          {project.status.replace("_", " ")}
        </Badge>
      </div>
      {project.description && <p className="mt-1 line-clamp-2 text-sm text-slate-400">{project.description}</p>}
      {project.tech_stack && project.tech_stack.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {project.tech_stack.slice(0, 5).map((t) => (
            <Badge key={t} variant="outline" className="text-[10px]">
              {t}
            </Badge>
          ))}
        </div>
      )}
      <div className="mt-4 flex items-center gap-3">
        <Progress value={pct} className="flex-1" />
        <span className="font-mono text-xs text-slate-500">
          {done}/{milestones.length}
        </span>
      </div>
      <div className="mt-3 flex gap-3 text-xs text-slate-500">
        {project.github_url && (
          <span className="flex items-center gap-1">
            <Github className="h-3 w-3" /> GitHub
          </span>
        )}
        {project.demo_url && (
          <span className="flex items-center gap-1">
            <ExternalLink className="h-3 w-3" /> Demo
          </span>
        )}
      </div>
    </Link>
  );
}
