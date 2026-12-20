"use client";

import Link from "next/link";
import { CalendarHeart, CheckCircle2, Hourglass, Search, XCircle } from "lucide-react";
import { PageHeader, StatCard, StatGrid } from "@/components/dashboard-ui";
import { buttonVariants } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/states";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useFetch } from "@/hooks/use-fetch";

interface Stats { total: number; pending: number; accepted: number; rejected: number; cancelled: number }

export default function CustomerOverview() {
  const { user } = useCurrentUser();
  const { data, loading, error, reload } = useFetch<Stats>("/customer/stats");
  if (error) return <ErrorState message={error} onRetry={reload} />;
  return (
    <>
      <PageHeader title={`Hello, ${user?.name?.split(" ")[0]}`} description="Track the booking requests you have sent to vendors."
        action={<Link href="/services" className={buttonVariants()}><Search className="size-4" /> Browse services</Link>} />
      <StatGrid>
        <StatCard label="Total booking requests" value={data?.total} icon={CalendarHeart} loading={loading} />
        <StatCard label="Pending" value={data?.pending} icon={Hourglass} loading={loading} />
        <StatCard label="Accepted" value={data?.accepted} icon={CheckCircle2} loading={loading} />
        <StatCard label="Rejected" value={data?.rejected} icon={XCircle} loading={loading} />
      </StatGrid>
    </>
  );
}
