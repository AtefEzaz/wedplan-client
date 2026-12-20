"use client";

import { Clock, Package, Receipt, ShieldCheck, Store, Users, UsersRound } from "lucide-react";
import { PageHeader, StatCard, StatGrid } from "@/components/dashboard-ui";
import { ErrorState } from "@/components/ui/states";
import { useFetch } from "@/hooks/use-fetch";
import { formatPrice } from "@/lib/utils";

interface Stats { totalUsers: number; totalVendors: number; totalCustomers: number; totalServices: number; pendingServices: number; totalTransactions: number; revenue: number }

export default function AdminOverview() {
  const { data, loading, error, reload } = useFetch<Stats>("/admin/stats");
  if (error) return <ErrorState message={error} onRetry={reload} />;
  return (
    <>
      <PageHeader title="Admin overview" description="A live summary of users, services and payments on the platform." />
      <StatGrid>
        <StatCard label="Registered users" value={data?.totalUsers} icon={UsersRound} loading={loading} />
        <StatCard label="Vendors" value={data?.totalVendors} icon={Store} loading={loading} />
        <StatCard label="Customers" value={data?.totalCustomers} icon={Users} loading={loading} />
        <StatCard label="Total services" value={data?.totalServices} icon={Package} loading={loading} />
        <StatCard label="Pending services" value={data?.pendingServices} icon={Clock} loading={loading} />
        <StatCard label="Transactions" value={data?.totalTransactions} icon={Receipt} loading={loading} />
      </StatGrid>
      {data && <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="size-4 text-success" /> Verified subscription revenue: <span className="font-semibold text-foreground">{formatPrice(data.revenue)}</span></p>}
    </>
  );
}
