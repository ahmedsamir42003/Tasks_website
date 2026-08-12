import { cn } from "@/lib/utils";
import type { LucideIcon } from "lucide-react";

export function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  accent = "primary",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  accent?: "primary" | "success" | "warning" | "danger" | "ai" | "ml" | "mlops" | "interview";
}) {
  const accentMap: Record<string, string> = {
    primary: "text-primary-soft bg-primary/15",
    success: "text-success bg-success/15",
    warning: "text-warning bg-warning/15",
    danger: "text-danger bg-danger/15",
    ai: "text-ai bg-ai/15",
    ml: "text-ml bg-ml/15",
    mlops: "text-mlops bg-mlops/15",
    interview: "text-interview bg-interview/15",
  };

  return (
    <div className="hud-panel rounded-lg p-4">
      <div className="flex items-center gap-3">
        <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-md", accentMap[accent])}>
          <Icon className="h-4.5 w-4.5" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
          <p className="font-mono text-lg font-bold leading-tight text-slate-100">{value}</p>
        </div>
      </div>
      {sub && <p className="mt-2 text-xs text-slate-500">{sub}</p>}
    </div>
  );
}
