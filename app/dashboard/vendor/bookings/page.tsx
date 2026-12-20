"use client";

import { useState } from "react";
import { CalendarCheck, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/avatar";
import { PageHeader, TableShell, TableSkeleton, Td, Th } from "@/components/dashboard-ui";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useFetch } from "@/hooks/use-fetch";
import { api } from "@/lib/api";
import { cn, formatDate } from "@/lib/utils";
import type { Booking } from "@/lib/types";

const tabs = ["all", "pending", "accepted", "rejected", "cancelled"] as const;

export default function VendorBookings() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("all");
  const { data, loading, error, reload } = useFetch<Booking[]>("/vendor/bookings");
  const [busy, setBusy] = useState<string | null>(null);
  const rows = (data ?? []).filter((b) => tab === "all" || b.status === tab);

  async function act(b: Booking, status: "accepted" | "rejected") {
    setBusy(b._id + status);
    try {
      await api(`/vendor/bookings/${b._id}`, { method: "PATCH", body: { status } });
      toast.success(status === "accepted" ? "Booking accepted" : "Booking rejected");
    } catch (e) {
      toast.error((e as Error).message);
    } finally { setBusy(null); reload(); }
  }

  return (
    <>
      <PageHeader title="Booking requests" description="Accept or reject requests from customers. Each request can be processed once." />
      <div className="mb-5 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cn("cursor-pointer rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors", tab === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted")}>{t}</button>
        ))}
      </div>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <TableSkeleton /> : !rows.length ? (
        <EmptyState icon={CalendarCheck} title="No booking requests here" description="Requests from customers will appear in this list." />
      ) : (
        <TableShell>
          <thead><tr><Th>Customer</Th><Th>Service</Th><Th>Event</Th><Th>Message</Th><Th>Status</Th><Th className="text-right">Actions</Th></tr></thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b._id}>
                <Td><div className="flex items-center gap-2.5"><Avatar src={b.customer?.image} name={b.customer?.name} /><div><p className="font-semibold">{b.customer?.name ?? "Customer"}</p><p className="text-xs text-muted-foreground">{b.customer?.email}</p></div></div></Td>
                <Td className="max-w-48 font-medium">{b.serviceName}</Td>
                <Td><p className="font-medium">{formatDate(b.eventDate, true)}</p><p className="text-xs text-muted-foreground">{b.eventLocation}</p></Td>
                <Td className="max-w-56 text-muted-foreground"><p className="line-clamp-2">{b.message || "—"}</p></Td>
                <Td><StatusBadge status={b.status} /></Td>
                <Td>
                  {b.status === "pending" ? (
                    <div className="flex justify-end gap-1.5">
                      <Button size="sm" loading={busy === b._id + "accepted"} disabled={!!busy} onClick={() => act(b, "accepted")}><Check className="size-3.5" /> Accept</Button>
                      <Button size="sm" variant="outline" loading={busy === b._id + "rejected"} disabled={!!busy} onClick={() => act(b, "rejected")}><X className="size-3.5" /> Reject</Button>
                    </div>
                  ) : <p className="text-right text-xs text-muted-foreground">Processed</p>}
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}
    </>
  );
}
