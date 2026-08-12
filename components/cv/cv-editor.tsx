"use client";

import { useState, useTransition } from "react";
import { Save, Plus, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/toaster";
import { upsertCvVersion } from "@/lib/actions";
import { cn } from "@/lib/utils";
import type { CvVersion } from "@/lib/types";

const CHECKLIST_ITEMS = [
  "ATS-friendly",
  "Strong summary",
  "Projects have measurable results",
  "GitHub links",
  "Portfolio",
  "LinkedIn",
  "AI Engineer keywords",
  "ML keywords",
  "MLOps keywords",
];

export function CvEditor({ versions }: { versions: CvVersion[] }) {
  const [active, setActive] = useState<CvVersion | null>(versions[0] ?? null);
  const [creating, setCreating] = useState(versions.length === 0);
  const [name, setName] = useState("");
  const [content, setContent] = useState(active?.content ?? "");
  const [checklist, setChecklist] = useState<Record<string, boolean>>(active?.checklist ?? {});
  const [pending, startTransition] = useTransition();
  const { toast } = useToast();

  function selectVersion(v: CvVersion) {
    setActive(v);
    setContent(v.content ?? "");
    setChecklist(v.checklist ?? {});
    setCreating(false);
  }

  function save() {
    startTransition(async () => {
      await upsertCvVersion({
        id: active?.id,
        version_name: active?.version_name ?? (name || "CV v1"),
        content,
        checklist,
        status: active?.status ?? "draft",
      });
      toast({ kind: "success", title: "CV saved" });
    });
  }

  function createNew() {
    if (!name.trim()) return;
    startTransition(async () => {
      await upsertCvVersion({ version_name: name.trim(), content: "", checklist: {} });
      toast({ kind: "success", title: "New CV version created" });
      setCreating(false);
      setName("");
    });
  }

  const checkedCount = Object.values(checklist).filter(Boolean).length;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Versions</p>
          <button onClick={() => setCreating(true)} className="text-primary-soft hover:text-primary">
            <Plus className="h-4 w-4" />
          </button>
        </div>
        {versions.map((v) => (
          <button
            key={v.id}
            onClick={() => selectVersion(v)}
            className={cn(
              "flex items-center justify-between rounded-md border px-3 py-2.5 text-left text-sm",
              active?.id === v.id ? "border-primary/50 bg-primary/10 text-primary-soft" : "border-base-700/60 text-slate-300 hover:border-base-600"
            )}
          >
            <span className="flex items-center gap-2">
              <FileText className="h-3.5 w-3.5" /> {v.version_name}
            </span>
            <Badge variant="outline" className="capitalize">
              {v.status}
            </Badge>
          </button>
        ))}
        {creating && (
          <div className="flex gap-2 rounded-md border border-base-700/60 p-2">
            <Input autoFocus placeholder="Version name" value={name} onChange={(e) => setName(e.target.value)} className="h-8" />
            <Button size="sm" onClick={createNew} disabled={pending}>
              Add
            </Button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4 lg:col-span-2">
        {active || creating ? (
          <>
            <div className="flex flex-col gap-1.5">
              <Label>CV content (paste your CV text, or draft it here)</Label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={14}
                placeholder="Paste or draft your CV content here..."
                className="w-full resize-y rounded-md border border-base-600 bg-base-800 px-3 py-2 font-mono text-xs leading-relaxed text-slate-200 placeholder:text-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
            </div>

            <div className="hud-panel rounded-lg p-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-medium text-slate-200">Checklist</p>
                <span className="font-mono text-xs text-slate-500">
                  {checkedCount}/{CHECKLIST_ITEMS.length}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {CHECKLIST_ITEMS.map((item) => (
                  <label key={item} className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 hover:bg-base-800/60">
                    <Checkbox
                      checked={!!checklist[item]}
                      onCheckedChange={(v) => setChecklist((c) => ({ ...c, [item]: v }))}
                    />
                    <span className="text-sm text-slate-300">{item}</span>
                  </label>
                ))}
              </div>
            </div>

            <Button onClick={save} disabled={pending} className="self-start">
              <Save className="h-4 w-4" /> Save CV
            </Button>
          </>
        ) : (
          <p className="py-10 text-center text-sm text-slate-500">Create a CV version to get started.</p>
        )}
      </div>
    </div>
  );
}
