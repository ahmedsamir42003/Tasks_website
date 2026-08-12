"use client";
import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Checkbox({
  checked,
  onCheckedChange,
  className,
}: {
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition-all",
        checked ? "border-success bg-success/20" : "border-base-500 bg-base-800 hover:border-primary",
        className
      )}
    >
      {checked && <Check className="h-4 w-4 text-success" strokeWidth={3} />}
    </button>
  );
}
