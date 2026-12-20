import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function PageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-4xl font-semibold sm:text-[2.6rem]">{title}</h1>
        {description && <p className="mt-1.5 max-w-xl text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, loading }: { label: string; value: React.ReactNode; icon: LucideIcon; loading?: boolean }) {
  return (
    <Card className="flex items-center gap-4 p-5">
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-blush text-primary"><Icon className="size-5" /></span>
      <div className="min-w-0">
        <p className="truncate text-sm text-muted-foreground">{label}</p>
        {loading ? <Skeleton className="mt-1 h-8 w-16" /> : <p className="font-serif text-3xl font-semibold leading-tight">{value}</p>}
      </div>
    </Card>
  );
}

export const StatGrid = ({ children }: { children: React.ReactNode }) => <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{children}</div>;

export function TableShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-card">
      <table className="w-full min-w-[720px] text-left text-sm">{children}</table>
    </div>
  );
}
export const Th = ({ children, className = "" }: { children?: React.ReactNode; className?: string }) => (
  <th className={`border-b border-border bg-muted/60 px-4 py-3 text-xs font-semibold text-muted-foreground ${className}`}>{children}</th>
);
export const Td = ({ children, className = "" }: { children?: React.ReactNode; className?: string }) => (
  <td className={`border-b border-border/60 px-4 py-3.5 align-middle last:border-b-0 ${className}`}>{children}</td>
);

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return <div className="space-y-3">{Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>;
}
