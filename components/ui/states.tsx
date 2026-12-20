import Link from "next/link";
import { AlertCircle, Loader2, type LucideIcon } from "lucide-react";
import { Button } from "./button";

export function PageLoader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-live="polite">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-primary" aria-hidden /> {label}…
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, href, action }: {
  icon: LucideIcon; title: string; description?: string; href?: string; action?: string;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/60 px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-blush text-primary"><Icon className="size-5" /></span>
      <h3 className="mt-4 font-serif text-xl font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {href && action && (
        <Link href={href} className="mt-5 inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">{action}</Link>
      )}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-destructive/20 bg-destructive/5 px-6 py-12 text-center" role="alert">
      <AlertCircle className="size-8 text-destructive" aria-hidden />
      <h3 className="mt-3 font-serif text-xl font-semibold">Something went wrong</h3>
      <p className="mt-1 max-w-md text-sm text-muted-foreground">{message}</p>
      {onRetry && <Button variant="outline" className="mt-4" onClick={onRetry}>Try again</Button>}
    </div>
  );
}
