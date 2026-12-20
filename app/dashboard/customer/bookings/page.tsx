"use client";

import { useState } from "react";
import { CalendarHeart, Eye, MapPin } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, TableSkeleton } from "@/components/dashboard-ui";
import { SmartImage } from "@/components/smart-image";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useFetch } from "@/hooks/use-fetch";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Booking } from "@/lib/types";

export default function CustomerBookings() {
  const { data, loading, error, reload } = useFetch<Booking[]>("/customer/bookings");
  const [view, setView] = useState<Booking | null>(null);
  const [cancel, setCancel] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);

  async function doCancel() {
    if (!cancel) return;
    setBusy(true);
    try {
      await api(`/bookings/${cancel._id}/cancel`, { method: "PATCH" });
      toast.success("Booking request cancelled");
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); setCancel(null); reload(); }
  }

  const vendorName = (b: Booking) => b.vendor?.businessName || b.vendor?.name || "Vendor";

  return (
    <>
      <PageHeader title="My bookings" description="You can cancel a request while it is still pending." />
      {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <TableSkeleton rows={3} /> : !data?.length ? (
        <EmptyState icon={CalendarHeart} title="No booking requests yet" description="Find a vendor you like and send your first request." href="/services" action="Browse services" />
      ) : (
        <div className="grid gap-4">
          {data.map((b) => (
            <article key={b._id} className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center">
              <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-44"><SmartImage src={b.serviceImage} alt="" sizes="180px" /></div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><h2 className="font-serif text-2xl font-semibold">{b.serviceName}</h2><StatusBadge status={b.status} /></div>
                <p className="mt-1 text-sm text-muted-foreground">by {vendorName(b)}</p>
                <div className="mt-3 grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
                  <p><span className="text-muted-foreground">Event date: </span><span className="font-medium">{formatDate(b.eventDate, true)}</span></p>
                  <p className="flex items-center gap-1"><MapPin className="size-3.5 text-muted-foreground" /><span className="truncate font-medium">{b.eventLocation}</span></p>
                  <p><span className="text-muted-foreground">Requested: </span><span className="font-medium">{formatDate(b.createdAt)}</span></p>
                </div>
              </div>
              <div className="flex gap-2 sm:flex-col">
                <Button variant="outline" size="sm" onClick={() => setView(b)}><Eye className="size-3.5" /> Details</Button>
                {b.status === "pending" && <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10" onClick={() => setCancel(b)}>Cancel request</Button>}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal open={!!view} onClose={() => setView(null)} title="Booking details" description={view?.serviceName}>
        {view && (
          <dl className="space-y-3 text-sm">
            {[
              ["Status", <StatusBadge key="s" status={view.status} />],
              ["Vendor", vendorName(view)],
              ["Vendor email", view.vendor?.email ?? "—"],
              ["Event date", formatDate(view.eventDate, true)],
              ["Event location", view.eventLocation],
              ["Requested on", formatDate(view.createdAt)],
              ["Your message", view.message || "—"],
            ].map(([k, v]) => (
              <div key={String(k)} className="flex justify-between gap-6 border-b border-border/60 pb-3 last:border-0"><dt className="text-muted-foreground">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
            ))}
          </dl>
        )}
      </Modal>
      <ConfirmDialog open={!!cancel} onClose={() => setCancel(null)} onConfirm={doCancel} loading={busy} title="Cancel this request?" description={`Your request for "${cancel?.serviceName}" will be cancelled and the vendor will no longer see it as pending.`} confirmLabel="Cancel request" />
    </>
  );
}
