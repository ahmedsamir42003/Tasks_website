import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, FolderGit2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TopicRow } from "@/components/stages/topic-row";
import { AddTopicForm } from "@/components/stages/add-topic-form";
import type { Topic, Task } from "@/lib/types";

export const dynamic = "force-dynamic";

const STAGE_RESOURCES: Record<number, { label: string; url: string }[]> = {
  1: [
    { label: "Abu Baker RAG playlist", url: "https://youtube.com/playlist?list=PLvLvlVqNQGHCUR2p0b8a0QpVjDUg50wQj" },
    { label: "Second RAG playlist", url: "https://youtube.com/playlist?list=PL5JZLxl_tFCcmulUU7suv9DkAFrOTm34w" },
  ],
  4: [{ label: "MLOps resource (Notion)", url: "https://app.notion.com/p/1ce3caec893380c5a383f5d81ef8a779" }],
};

export default async function StageDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: stage }, { data: topics }, { data: tasks }, { data: projects }] = await Promise.all([
    supabase.from("stages").select("*").eq("id", params.id).single(),
    supabase.from("topics").select("*").eq("stage_id", params.id).order("order_index"),
    supabase.from("tasks").select("*").eq("user_id", user.id).eq("stage_id", params.id),
    supabase.from("projects").select("id, name").eq("user_id", user.id).eq("stage_id", params.id),
  ]);

  if (!stage) notFound();

  const topicList = (topics ?? []) as Topic[];
  const taskList = (tasks ?? []) as Task[];
  const completedTopics = topicList.filter((t) => t.status === "completed").length;
  const topicPct = topicList.length ? Math.round((completedTopics / topicList.length) * 100) : 0;
  const completedTasks = taskList.filter((t) => t.status === "completed").length;
  const taskPct = taskList.length ? Math.round((completedTasks / taskList.length) * 100) : 0;
  const resources = STAGE_RESOURCES[stage.order_index] ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className="hud-panel rounded-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="h-3 w-3 rounded-full" style={{ background: stage.color }} />
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">Stage {stage.order_index}</p>
              <h1 className="font-display text-2xl font-bold text-slate-100">{stage.name}</h1>
            </div>
          </div>
          {stage.deadline && <Badge variant="outline" className="font-mono">Deadline: {stage.deadline}</Badge>}
        </div>
        <p className="mt-2 text-sm text-slate-400">{stage.description}</p>

        {resources.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {resources.map((r) => (
              <a
                key={r.url}
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-md border border-base-600 px-3 py-1.5 text-xs text-slate-300 hover:border-primary/50 hover:text-primary-soft"
              >
                {r.label} <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        )}

        {projects && projects.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {projects.map((p: any) => (
              <Link
                key={p.id}
                href={`/projects/${p.id}`}
                className="flex items-center gap-1.5 rounded-md border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs text-primary-soft hover:bg-primary/20"
              >
                <FolderGit2 className="h-3 w-3" /> {p.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Topic progress</CardTitle>
            <CardDescription>{completedTopics}/{topicList.length} topics completed</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={topicPct} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Task progress</CardTitle>
            <CardDescription>{completedTasks}/{taskList.length} tasks completed</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={taskPct} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Topics</CardTitle>
          <CardDescription>Tap a status pill to cycle: not started → learning → review → completed</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-0.5">
          {topicList.length === 0 && <p className="py-4 text-sm text-slate-500">No topics yet.</p>}
          {topicList.map((topic) => (
            <TopicRow key={topic.id} topic={topic} />
          ))}
          <AddTopicForm stageId={stage.id} />
        </CardContent>
      </Card>
    </div>
  );
}
