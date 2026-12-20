"use client";

import Link from "next/link";
import { CalendarCheck, CheckCircle2, Crown, Hourglass, Package, PlusCircle, Sparkles } from "lucide-react";
import { PageHeader, StatCard, StatGrid } from "@/components/dashboard-ui";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ErrorState } from "@/components/ui/states";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useFetch } from "@/hooks/use-fetch";

interface Stats { totalServices: number; activeServices: number; pendingRequests: number; acceptedBookings: number; plan: "free" | "premium"; slotsUsed: number; freeLimit: number }

export default function VendorOverview() {
  const { user } = useCurrentUser();
  const { data, loading, error, reload } = useFetch<Stats>("/vendor/stats");
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const premium = data?.plan === "premium";
  return (
    <>
      <PageHeader title={`Welcome, ${user?.businessName || user?.name?.split(" ")[0]}`} description="Here is how your services and booking requests are doing."
        action={<Link href="/dashboard/vendor/services/new" className={buttonVariants()}><PlusCircle className="size-4" /> Add service</Link>} />
      <StatGrid>
        <StatCard label="Total services" value={data?.totalServices} icon={Package} loading={loading} />
        <StatCard label="Active services" value={data?.activeServices} icon={CheckCircle2} loading={loading} />
        <StatCard label="Pending booking requests" value={data?.pendingRequests} icon={Hourglass} loading={loading} />
        <StatCard label="Accepted bookings" value={data?.acceptedBookings} icon={CalendarCheck} loading={loading} />
        <StatCard label="Current plan" value={premium ? "Premium" : "Free"} icon={Crown} loading={loading} />
      </StatGrid>
      {data && !premium && (
        <Card className="mt-6 bg-blush/50">
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-1 size-5 text-primary" />
              <div>
                <p className="font-serif text-xl font-semibold">{data.slotsUsed} of {data.freeLimit} free service slots used</p>
                <p className="text-sm text-muted-foreground">Upgrade to Premium for unlimited services and a verified badge.</p>
              </div>
            </div>
            <Link href="/dashboard/vendor/subscription" className={buttonVariants()}>See Premium</Link>
          </CardContent>
        </Card>
      )}
    </>
  );
}
