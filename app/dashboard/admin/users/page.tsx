"use client";

import { useEffect, useState } from "react";
import { Ban, Eye, Search, UserCheck, UsersRound } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/avatar";
import { PageHeader, TableShell, TableSkeleton, Td, Th } from "@/components/dashboard-ui";
import { Pagination } from "@/components/pagination";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { ConfirmDialog, Modal } from "@/components/ui/modal";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useFetch } from "@/hooks/use-fetch";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { ManagedUser, Paginated } from "@/lib/types";

export default function AdminUsers() {
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<ManagedUser | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { const t = setTimeout(() => { setSearch(text.trim()); setPage(1); }, 400); return () => clearTimeout(t); }, [text]);
  const qs = new URLSearchParams({ page: String(page), limit: "10", ...(search && { search }), ...(role && { role }) });
  const { data, loading, error, reload } = useFetch<Paginated<ManagedUser>>(`/admin/users?${qs}`);
  const detail = useFetch<ManagedUser>(detailId ? `/admin/users/${detailId}` : null);

  async function toggleBlock() {
    if (!target) return;
    setBusy(true);
    try {
      await api(`/admin/users/${target._id}/block`, { method: "PATCH", body: { isBlocked: !target.isBlocked } });
      toast.success(target.isBlocked ? "User unblocked" : "User blocked");
      setTarget(null);
      reload();
    } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <>
      <PageHeader title="Manage users" description="Search accounts, review details and block access when needed." />
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_200px]">
        <div className="relative"><Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-10" placeholder="Search by name or email…" aria-label="Search users" value={text} onChange={(e) => setText(e.target.value)} /></div>
        <Select aria-label="Filter by role" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
          <option value="">All roles</option><option value="customer">Customers</option><option value="vendor">Vendors</option><option value="admin">Admins</option>
        </Select>
      </div>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <TableSkeleton /> : !data?.items.length ? (
        <EmptyState icon={UsersRound} title="No users found" description="Try a different search or role filter." />
      ) : (
        <>
          <TableShell>
            <thead><tr><Th>User</Th><Th>Role</Th><Th>Plan</Th><Th>Status</Th><Th className="text-right">Actions</Th></tr></thead>
            <tbody>
              {data.items.map((u) => (
                <tr key={u._id}>
                  <Td><div className="flex items-center gap-3"><Avatar src={u.image} name={u.name} /><div className="min-w-0"><p className="truncate font-semibold">{u.name}</p><p className="truncate text-xs text-muted-foreground">{u.email}</p></div></div></Td>
                  <Td><Badge tone={u.role === "admin" ? "brass" : "plum"} className="capitalize">{u.role}</Badge></Td>
                  <Td className="capitalize">{u.role === "vendor" ? u.subscriptionPlan || "free" : "—"}</Td>
                  <Td><StatusBadge status={u.isBlocked ? "blocked" : "active"} /></Td>
                  <Td>
                    <div className="flex justify-end gap-1.5">
                      <Button variant="outline" size="sm" onClick={() => setDetailId(u._id)}><Eye className="size-3.5" /> View</Button>
                      {u.role !== "admin" && (u.isBlocked
                        ? <Button size="sm" variant="soft" onClick={() => setTarget(u)}><UserCheck className="size-3.5" /> Unblock</Button>
                        : <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => setTarget(u)}><Ban className="size-3.5" /> Block</Button>)}
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}

      <Modal open={!!detailId} onClose={() => setDetailId(null)} title="User details">
        {detail.loading || !detail.data ? <p className="text-sm text-muted-foreground">Loading…</p> : (
          <div>
            <div className="mb-4 flex items-center gap-4"><Avatar src={detail.data.image} name={detail.data.name} className="size-16 text-lg" /><div><p className="font-serif text-2xl font-semibold">{detail.data.name}</p><p className="text-sm text-muted-foreground">{detail.data.email}</p></div></div>
            <dl className="space-y-3 text-sm">
              {[
                ["Role", detail.data.role], ["Status", detail.data.isBlocked ? "Blocked" : "Active"],
                ...(detail.data.role === "vendor" ? [["Business", detail.data.businessName || "—"], ["Plan", detail.data.subscriptionPlan || "free"], ["Services", String(detail.data.stats?.services ?? 0)]] : []),
                ["Bookings", String(detail.data.stats?.bookings ?? 0)],
                ["Joined", detail.data.createdAt ? formatDate(detail.data.createdAt) : "—"],
              ].map(([k, v]) => <div key={k} className="flex justify-between gap-6 border-b border-border/60 pb-3 last:border-0"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium capitalize">{v}</dd></div>)}
            </dl>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={!!target} onClose={() => setTarget(null)} onConfirm={toggleBlock} loading={busy} destructive={!target?.isBlocked}
        title={target?.isBlocked ? "Unblock this user?" : "Block this user?"}
        description={target?.isBlocked ? `${target?.name} will be able to sign in and use the platform again.` : `${target?.name} will be signed out and lose access to protected features.`}
        confirmLabel={target?.isBlocked ? "Unblock" : "Block user"} />
    </>
  );
}
