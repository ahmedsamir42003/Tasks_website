import { daysUntil, deadlineUrgency, URGENCY_STYLES } from "@/lib/xp";
import { cn } from "@/lib/utils";

export function Countdown({ label, dateIso }: { label: string; dateIso: string | null }) {
  const days = daysUntil(dateIso);
  const urgency = deadlineUrgency(days);
  const style = URGENCY_STYLES[urgency];

  if (days === null) {
    return (
      <div className="flex items-center gap-2 font-mono text-xs text-slate-500">
        <span className="h-2 w-2 rounded-full bg-slate-600" /> No deadline set
      </div>
    );
  }

  const text =
    urgency === "overdue"
      ? `${Math.abs(days)} DAYS OVERDUE`
      : urgency === "today"
      ? "DUE TODAY"
      : `${days} DAY${days === 1 ? "" : "S"} UNTIL ${label.toUpperCase()}`;

  return (
    <div className="flex items-center gap-2 font-mono text-xs">
      <span className={cn("h-2 w-2 rounded-full animate-pulse-glow", style.dot)} />
      <span className={cn("font-semibold tracking-wide", style.text)}>{text}</span>
    </div>
  );
}
