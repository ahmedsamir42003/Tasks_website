import { xpProgress } from "@/lib/xp";
import { Progress } from "@/components/ui/progress";

export function XpBar({ xp }: { xp: number }) {
  const p = xpProgress(xp);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold text-glow text-slate-100">Lv.{p.level}</span>
          <span className="font-mono text-xs uppercase tracking-widest text-primary-soft">{p.title}</span>
        </div>
        <span className="font-mono text-xs text-slate-400">
          {xp.toLocaleString()} XP{!p.isMax && ` · ${p.xpForNextLevel - p.xpIntoLevel} to next level`}
        </span>
      </div>
      <Progress value={p.percent} />
    </div>
  );
}
