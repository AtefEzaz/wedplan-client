"use client";

import { useState } from "react";
import { Receipt } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { PageHeader, TableShell, TableSkeleton, Td, Th } from "@/components/dashboard-ui";
import { Pagination } from "@/components/pagination";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useFetch } from "@/hooks/use-fetch";
import { formatDate, formatPrice } from "@/lib/utils";
import type { Paginated, Transaction } from "@/lib/types";

export default function AdminTransactions() {
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useFetch<Paginated<Transaction>>(`/admin/transactions?page=${page}&limit=10`);
  return (
    <>
      <PageHeader title="Transactions" description="Payment records are written only by verified Stripe webhook events and cannot be edited here." />
      {error ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <TableSkeleton /> : !data?.items.length ? (
        <EmptyState icon={Receipt} title="No transactions yet" description="Premium subscription payments will be listed here." />
      ) : (
        <>
          <TableShell>
            <thead><tr><Th>Vendor</Th><Th>Plan</Th><Th>Amount</Th><Th>Status</Th><Th>Date</Th></tr></thead>
            <tbody>
              {data.items.map((t) => (
                <tr key={t._id}>
                  <Td><div className="flex items-center gap-3"><Avatar src={t.vendor?.image} name={t.vendor?.name} /><div className="min-w-0"><p className="truncate font-semibold">{t.vendor?.businessName || t.vendor?.name || "Unknown vendor"}</p><p className="truncate text-xs text-muted-foreground">{t.vendor?.email}</p></div></div></Td>
                  <Td className="capitalize">{t.plan}</Td>
                  <Td className="font-semibold">{formatPrice(t.amount, t.currency.toUpperCase())}</Td>
                  <Td><StatusBadge status={t.status} /></Td>
                  <Td>{formatDate(t.createdAt)}</Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </>
  );
}
