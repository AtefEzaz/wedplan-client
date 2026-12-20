"use client";

import Link from "next/link";
import { useState } from "react";
import { Package, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, TableShell, TableSkeleton, Td, Th } from "@/components/dashboard-ui";
import { SmartImage } from "@/components/smart-image";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/modal";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useFetch } from "@/hooks/use-fetch";
import { api, ApiError } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import type { Service } from "@/lib/types";

export default function VendorServices() {
  const { data, loading, error, reload, setData } = useFetch<Service[]>("/vendor/services");
  const [target, setTarget] = useState<Service | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function toggle(s: Service) {
    setBusy(s._id);
    try {
      await api(`/vendor/services/${s._id}/availability`, { method: "PATCH", body: { isActive: !s.isActive } });
      setData((d) => d && d.map((x) => (x._id === s._id ? { ...x, isActive: !s.isActive } : x)));
      toast.success(s.isActive ? "Service paused" : "Service is available again");
    } catch (e) {
      toast.error((e as ApiError).message);
    } finally { setBusy(null); }
  }

  async function remove() {
    if (!target) return;
    setDeleting(true);
    try {
      await api(`/vendor/services/${target._id}`, { method: "DELETE" });
      toast.success("Service deleted");
      setTarget(null);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally { setDeleting(false); }
  }

  return (
    <>
      <PageHeader title="My services" description="Services need admin approval before customers can see them."
        action={<Link href="/dashboard/vendor/services/new" className={buttonVariants()}><PlusCircle className="size-4" /> Add service</Link>} />
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <TableSkeleton /> : !data?.length ? (
        <EmptyState icon={Package} title="You have not added a service yet" description="Add your first service and submit it for review." href="/dashboard/vendor/services/new" action="Add a service" />
      ) : (
        <TableShell>
          <thead><tr><Th>Service</Th><Th>Category</Th><Th>Price</Th><Th>Approval</Th><Th>Availability</Th><Th className="text-right">Actions</Th></tr></thead>
          <tbody>
            {data.map((s) => (
              <tr key={s._id}>
                <Td>
                  <div className="flex items-center gap-3">
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted"><SmartImage src={s.images[0]} alt="" sizes="48px" /></div>
                    <div className="min-w-0"><p className="max-w-56 truncate font-semibold">{s.serviceName}</p><p className="text-xs text-muted-foreground">{s.location}</p></div>
                  </div>
                </Td>
                <Td><Badge tone="plum">{s.category}</Badge></Td>
                <Td className="font-semibold">{formatPrice(s.price)}</Td>
                <Td><StatusBadge status={s.status} />{s.status === "rejected" && <p className="mt-1 text-xs text-muted-foreground">Edit to resubmit</p>}</Td>
                <Td>
                  <button role="switch" aria-checked={s.isActive} aria-label={`Availability for ${s.serviceName}`} disabled={busy === s._id} onClick={() => toggle(s)}
                    className={cn("relative h-6 w-11 cursor-pointer rounded-full transition-colors disabled:opacity-50", s.isActive ? "bg-success" : "bg-border")}>
                    <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-all", s.isActive ? "left-[22px]" : "left-0.5")} />
                  </button>
                </Td>
                <Td>
                  <div className="flex justify-end gap-1.5">
                    <Link href={`/dashboard/vendor/services/${s._id}/edit`} className={buttonVariants({ variant: "outline", size: "sm" })}><Pencil className="size-3.5" /> Edit</Link>
                    <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10" onClick={() => setTarget(s)}><Trash2 className="size-3.5" /> Delete</Button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}
      <ConfirmDialog open={!!target} onClose={() => setTarget(null)} onConfirm={remove} loading={deleting} title="Delete this service?" description={`"${target?.serviceName}" will be removed and its pending booking requests cancelled.`} confirmLabel="Delete service" />
    </>
  );
}
