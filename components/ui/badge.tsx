import * as React from "react";
import { cn } from "@/lib/utils";

const tones = {
  neutral: "bg-muted text-muted-foreground",
  plum: "bg-primary/10 text-primary",
  success: "bg-success/12 text-success",
  warning: "bg-amber-100 text-amber-800",
  danger: "bg-destructive/10 text-destructive",
  brass: "bg-brass/15 text-[#7d5f2a]",
} as const;

export function Badge({ tone = "neutral", className, ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof tones }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone], className)} {...props} />;
}

const statusTone: Record<string, keyof typeof tones> = {
  pending: "warning", approved: "success", accepted: "success", paid: "success", active: "success",
  rejected: "danger", failed: "danger", blocked: "danger", cancelled: "neutral", paused: "neutral",
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={statusTone[status] ?? "neutral"} className="capitalize">{status}</Badge>;
}
