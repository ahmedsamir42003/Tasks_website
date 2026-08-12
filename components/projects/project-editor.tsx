"use client";

import { useState, useTransition } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toaster";
import { updateProject } from "@/lib/actions";
import type { Project } from "@/lib/types";

const FIELD_GROUPS: { key: keyof Project; label: string; placeholder: string }[][] = [
  [
    { key: "github_url", label: "GitHub URL", placeholder: "https://github.com/you/project" },
    { key: "demo_url", label: "Demo URL", placeholder: "https://your-demo.vercel.app" },
  ],
];

const TEXTAREA_FIELDS: { key: keyof Project; label: string; placeholder: string }[] = [
  { key: "architecture", label: "Architecture", placeholder: "Describe the system architecture..." },
  { key: "dataset", label: "Documents / Dataset", placeholder: "What data does this use?" },
  { key: "evaluation", label: "Evaluation", placeholder: "How do you measure quality?" },
  { key: "deployment", label: "Deployment", placeholder: "How and where is this deployed?" },
  { key: "interview_explanation", label: "Explain this project in 2 minutes", placeholder: "Your elevator pitch for interviews..." },
];

export function ProjectEditor({ project }: { project: Project }) {
  const [values, setValues] = useState<Record<string, string>>({
    github_url: project.github_url ?? "",
    demo_url: project.demo_url ?? "",
    architecture: project.architecture ?? "",
    dataset: project.dataset ?? "",
    evaluation: project.evaluation ?? "",
    deployment: project.deployment ?? "",
    interview_explanation: project.interview_explanation ?? "",
  });
  const [pending, startTransition] = useTransition();
  const { toast } = useToast();

  function save() {
    startTransition(async () => {
      await updateProject(project.id, values);
      toast({ kind: "success", title: "Project saved" });
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {FIELD_GROUPS[0].map((f) => (
          <div key={f.key} className="flex flex-col gap-1.5">
            <Label>{f.label}</Label>
            <Input
              value={values[f.key as string]}
              placeholder={f.placeholder}
              onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
            />
          </div>
        ))}
      </div>

      {TEXTAREA_FIELDS.map((f) => (
        <div key={f.key} className="flex flex-col gap-1.5">
          <Label>{f.label}</Label>
          <textarea
            value={values[f.key as string]}
            placeholder={f.placeholder}
            onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
            rows={f.key === "interview_explanation" ? 4 : 3}
            className="w-full resize-y rounded-md border border-base-600 bg-base-800 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>
      ))}

      <Button onClick={save} disabled={pending} className="self-start">
        <Save className="h-4 w-4" /> Save project details
      </Button>
    </div>
  );
}
