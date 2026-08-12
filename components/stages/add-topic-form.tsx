"use client";

import { useState, useTransition } from "react";
import { Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createTopic } from "@/lib/actions";

export function AddTopicForm({ stageId }: { stageId: string }) {
  const [name, setName] = useState("");
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    startTransition(async () => {
      await createTopic({ stage_id: stageId, name: name.trim() });
      setName("");
      setOpen(false);
    });
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="mt-2 flex items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-500 hover:bg-base-800 hover:text-primary-soft"
      >
        <Plus className="h-4 w-4" /> Add topic
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="mt-2 flex items-center gap-2 px-3">
      <Input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="New topic name"
        className="h-9"
      />
      <Button size="sm" type="submit" disabled={pending}>
        Add
      </Button>
      <Button size="sm" type="button" variant="ghost" onClick={() => setOpen(false)}>
        Cancel
      </Button>
    </form>
  );
}
