"use client";

import { useEffect, useState } from "react";
import { Check, Package, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, TableShell, TableSkeleton, Td, Th } from "@/components/dashboard-ui";
import { Pagination } from "@/components/pagination";
import { SmartImage } from "@/components/smart-image";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { ConfirmDialog } from "@/components/ui/modal";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useFetch } from "@/hooks/use-fetch";
import { api } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import type { Paginated, Service } from "@/lib/types";

export default function AdminServices() {
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<Service | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => { const t = setTimeout(() => { setSearch(text.trim()); setPage(1); }, 400); return () => clearTimeout(t); }, [text]);
  const qs = new URLSearchParams({ page: String(page), limit: "10", ...(search && { search }), ...(status && { status }), ...(category && { category }) });
  const { data, loading, error, reload } = useFetch<Paginated<Service>>(`/admin/services?${qs}`);

  async function setServiceStatus(s: Service, next: "approved" | "rejected" | "pending") {
    setBusy(s._id + next);
    try {
      await api(`/admin/services/${s._id}/status`, { method: "PATCH", body: { status: next } });
      toast.success(`Service ${next}`);
      reload();
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(null); }
  }

  async function remove() {
    if (!target) return;
    setBusy("delete");
    try {
      await api(`/admin/services/${target._id}`, { method: "DELETE" });
      toast.success("Service deleted");
      setTarget(null);
      reload();
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(null); }
  }

  return (
    <>
      <PageHeader title="Manage services" description="Approve new services, reject unsuitable ones, or remove inappropriate listings." />
      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_180px_240px]">
        <div className="relative sm:col-span-2 lg:col-span-1"><Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-10" placeholder="Search by service name…" aria-label="Search services" value={text} onChange={(e) => setText(e.target.value)} /></div>
        <Select aria-label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></Select>
        <Select aria-label="Category" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select>
      </div>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <TableSkeleton /> : !data?.items.length ? (
        <EmptyState icon={Package} title="No services found" description="Try different filters." />
      ) : (
        <>
          <TableShell>
            <thead><tr><Th>Service</Th><Th>Vendor</Th><Th>Price</Th><Th>Status</Th><Th className="text-right">Actions</Th></tr></thead>
            <tbody>
              {data.items.map((s) => (
                <tr key={s._id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted"><SmartImage src={s.images[0]} alt="" sizes="48px" /></div>
                      <div className="min-w-0"><p className="max-w-56 truncate font-semibold">{s.serviceName}</p><Badge tone="plum" className="mt-0.5">{s.category}</Badge></div>
                    </div>
                  </Td>
                  <Td>{s.vendor?.businessName || s.vendor?.name || "—"}</Td>
                  <Td className="font-semibold">{formatPrice(s.price)}</Td>
                  <Td><div className="flex flex-col items-start gap-1"><StatusBadge status={s.status} />{!s.isActive && <Badge>Paused</Badge>}</div></Td>
                  <Td>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {s.status !== "approved" && <Button size="sm" loading={busy === s._id + "approved"} disabled={!!busy} onClick={() => setServiceStatus(s, "approved")}><Check className="size-3.5" /> Approve</Button>}
                      {s.status !== "rejected" && <Button size="sm" variant="outline" loading={busy === s._id + "rejected"} disabled={!!busy} onClick={() => setServiceStatus(s, "rejected")}><X className="size-3.5" /> Reject</Button>}
                      <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => setTarget(s)}><Trash2 className="size-3.5" /></Button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
      <ConfirmDialog open={!!target} onClose={() => setTarget(null)} onConfirm={remove} loading={busy === "delete"} title="Delete this service?" description={`"${target?.serviceName}" will be permanently removed and its pending bookings cancelled.`} confirmLabel="Delete service" />
    </>
  );
}
