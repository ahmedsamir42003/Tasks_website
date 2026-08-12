"use client";

import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { Play, Pause, RotateCcw, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toaster";
import { logPomodoroSession } from "@/lib/actions";
import { cn } from "@/lib/utils";

const PRESETS = [25, 50, 90];

export function StudyTimer({ missionTitle }: { missionTitle?: string }) {
  const [durationMin, setDurationMin] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [custom, setCustom] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((s) => {
          if (s <= 1) {
            setRunning(false);
            setFinished(true);
            confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [running]);

  function setPreset(min: number) {
    setDurationMin(min);
    setSecondsLeft(min * 60);
    setRunning(false);
    setFinished(false);
  }

  function applyCustom() {
    const n = parseInt(custom, 10);
    if (n > 0 && n <= 240) setPreset(n);
  }

  async function confirmSession(completed: boolean) {
    setFinished(false);
    setSecondsLeft(durationMin * 60);
    if (completed) {
      const result = await logPomodoroSession(durationMin, missionTitle);
      toast({ kind: "xp", title: `+${result.xp} XP`, description: `${durationMin} min session logged` });
    }
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const pct = 100 - Math.round((secondsLeft / (durationMin * 60)) * 100);

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="flex items-center gap-2">
          <Timer className="h-4 w-4 text-primary-soft" /> Study Timer
        </CardTitle>
        <div className="flex gap-1">
          {PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => setPreset(p)}
              className={cn(
                "rounded-md px-2 py-1 font-mono text-xs transition-colors",
                durationMin === p && !custom
                  ? "bg-primary/20 text-primary-soft"
                  : "text-slate-500 hover:bg-base-700 hover:text-slate-300"
              )}
            >
              {p}m
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {finished ? (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <p className="font-display text-lg font-semibold text-slate-100">Session complete 🎉</p>
            <p className="text-sm text-slate-400">Did you complete the session?</p>
            <div className="flex gap-3">
              <Button variant="success" onClick={() => confirmSession(true)}>
                Yes, log it
              </Button>
              <Button variant="outline" onClick={() => confirmSession(false)}>
                No, discard
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="relative mx-auto flex h-40 w-40 items-center justify-center">
              <svg className="absolute h-full w-full -rotate-90">
                <circle cx="80" cy="80" r="72" stroke="#1B2233" strokeWidth="8" fill="none" />
                <circle
                  cx="80"
                  cy="80"
                  r="72"
                  stroke="#6C5CE7"
                  strokeWidth="8"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 72}
                  strokeDashoffset={2 * Math.PI * 72 * (1 - pct / 100)}
                  className="transition-all duration-1000 ease-linear"
                />
              </svg>
              <span className="font-mono text-3xl font-bold text-slate-100">
                {mm}:{ss}
              </span>
            </div>
            <div className="mt-5 flex items-center justify-center gap-3">
              <Button
                size="lg"
                onClick={() => setRunning((r) => !r)}
                disabled={secondsLeft === 0}
                className="w-32"
              >
                {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {running ? "Pause" : "Start"}
              </Button>
              <Button
                size="icon"
                variant="outline"
                onClick={() => {
                  setRunning(false);
                  setSecondsLeft(durationMin * 60);
                }}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-4 flex items-center justify-center gap-2">
              <input
                type="number"
                placeholder="Custom min"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                className="h-8 w-28 rounded-md border border-base-600 bg-base-800 px-2 text-center text-xs text-slate-200 placeholder:text-slate-600"
              />
              <Button size="sm" variant="outline" onClick={applyCustom}>
                Set
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
