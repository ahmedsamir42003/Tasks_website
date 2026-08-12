"use client";

import { useState, useTransition } from "react";
import { Plus, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toaster";
import { addMockInterview } from "@/lib/actions";

const TYPES = ["ML Theory", "AI Engineer", "System Design", "MLOps", "SQL", "AWS", "Python", "Behavioral"];

export function MockInterviewForm() {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState(TYPES[0]);
  const [score, setScore] = useState("7");
  const [count, setCount] = useState("10");
  const [weakAreas, setWeakAreas] = useState("");
  const [notes, setNotes] = useState("");
  const [pending, startTransition] = useTransition();
  const { toast } = useToast();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      await addMockInterview({
        type,
        score: parseFloat(score) || 0,
        questions_count: parseInt(count, 10) || 0,
        weak_areas: weakAreas.split(",").map((s) => s.trim()).filter(Boolean),
        notes,
      });
      toast({ kind: "xp", title: "+50 XP", description: "Mock interview logged" });
      setOpen(false);
      setWeakAreas("");
      setNotes("");
    });
  }

  if (!open) {
    return (
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> Log mock interview
      </Button>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mic className="h-4 w-4 text-interview" /> New mock interview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="col-span-2 flex flex-col gap-1.5">
              <Label>Type</Label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="h-10 rounded-md border border-base-600 bg-base-800 px-2 text-sm text-slate-100"
              >
                {TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Score (1-10)</Label>
              <Input type="number" min={1} max={10} value={score} onChange={(e) => setScore(e.target.value)} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label># Questions</Label>
              <Input type="number" min={1} value={count} onChange={(e) => setCount(e.target.value)} />
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Weak areas (comma-separated)</Label>
            <Input value={weakAreas} onChange={(e) => setWeakAreas(e.target.value)} placeholder="SQL window functions, System design tradeoffs" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Notes / action items</Label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full resize-y rounded-md border border-base-600 bg-base-800 px-3 py-2 text-sm text-slate-100"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={pending}>
              Save mock interview
            </Button>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
