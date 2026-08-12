import { Rocket } from "lucide-react";

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-base-900 px-4">
      <div className="pointer-events-none absolute inset-0 bg-grid-faint bg-grid opacity-40" />
      <div className="pointer-events-none absolute -left-40 top-0 h-[500px] w-[500px] rounded-full bg-primary/20 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full bg-ml/10 blur-[120px]" />

      <div className="hud-panel hud-corners relative w-full max-w-md rounded-lg p-8 shadow-glow">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-md bg-primary/20 text-primary-soft shadow-glow-sm">
            <Rocket className="h-6 w-6" />
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-primary-soft">Mission Control</p>
            <h1 className="font-display text-xl font-bold text-slate-100">{title}</h1>
          </div>
        </div>
        <p className="mb-6 text-sm text-slate-400">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}
