"use client";

import { useState } from "react";
import { BadgeCheck, Check, Crown } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, TableShell, Td, Th } from "@/components/dashboard-ui";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/modal";
import { ErrorState, PageLoader } from "@/components/ui/states";
import { useFetch } from "@/hooks/use-fetch";
import { api } from "@/lib/api";
import { cn, formatDate, formatPrice } from "@/lib/utils";
import type { Me, Transaction } from "@/lib/types";

export default function SubscriptionPage() {
  const me = useFetch<Me>("/me");
  const plans = useFetch<{ freeLimit: number; premiumPrice: number }>("/plans", { auth: false });
  const tx = useFetch<Transaction[]>("/vendor/transactions");
  const [loading, setLoading] = useState(false);
  const [confirm, setConfirm] = useState(false);

  async function upgrade() {
    setLoading(true);
    try {
      const { url } = await api<{ url: string }>("/payments/checkout", { method: "POST" });
      window.location.href = url;
    } catch (e) {
      toast.error((e as Error).message);
      setLoading(false);
    }
  }

  async function cancel() {
    setLoading(true);
    try {
      const r = await api<{ message: string }>("/payments/cancel", { method: "POST" });
      toast.success(r.message);
      setConfirm(false);
      me.reload();
    } catch (e) { toast.error((e as Error).message); } finally { setLoading(false); }
  }

  if (me.loading || plans.loading) return <PageLoader />;
  if (me.error || !me.data || !plans.data) return <ErrorState message={me.error ?? plans.error ?? "Could not load plans"} onRetry={me.reload} />;
  const premium = me.data.isPremium;
  const { freeLimit, premiumPrice } = plans.data;

  const Feature = ({ children }: { children: React.ReactNode }) => <li className="flex items-start gap-2.5 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-success" />{children}</li>;

  return (
    <>
      <PageHeader title="Subscription" description="Choose the plan that fits how many services you want to publish." />
      <div className="grid max-w-4xl gap-5 md:grid-cols-2">
        <Card className={cn(!premium && "border-primary ring-2 ring-primary/15")}>
          <CardContent>
            <div className="flex items-center justify-between"><h2 className="text-3xl font-semibold">Free</h2>{!premium && <Badge tone="plum">Current plan</Badge>}</div>
            <p className="mt-2 font-serif text-4xl font-semibold">$0<span className="text-base font-sans font-normal text-muted-foreground"> / month</span></p>
            <ul className="mt-6 space-y-3"><Feature>Maximum {freeLimit} active services</Feature><Feature>Basic vendor dashboard</Feature><Feature>Booking request management</Feature></ul>
          </CardContent>
        </Card>
        <Card className={cn("bg-gradient-to-br from-[#4a1f4d] to-[#2a1630] text-white", premium && "ring-2 ring-brass/60")}>
          <CardContent>
            <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-3xl font-semibold"><Crown className="size-6 text-brass" /> Premium</h2>{premium && <Badge tone="brass">Current plan</Badge>}</div>
            <p className="mt-2 font-serif text-4xl font-semibold">{formatPrice(premiumPrice)}<span className="text-base font-sans font-normal text-white/65"> / month</span></p>
            <ul className="mt-6 space-y-3 text-white/90">
              <li className="flex gap-2.5 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-brass" />Unlimited active services</li>
              <li className="flex gap-2.5 text-sm"><BadgeCheck className="mt-0.5 size-4 shrink-0 text-brass" />Premium Vendor badge on every listing</li>
              <li className="flex gap-2.5 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-brass" />All Free plan features</li>
            </ul>
            {premium ? (
              <div className="mt-6">
                <p className="text-sm text-white/75">{me.data.subscriptionCancelAtPeriodEnd ? "Ends" : "Renews"} on {me.data.subscriptionExpiresAt ? formatDate(me.data.subscriptionExpiresAt) : "—"}</p>
                {!me.data.subscriptionCancelAtPeriodEnd && <Button variant="light" className="mt-3" onClick={() => setConfirm(true)}>Cancel subscription</Button>}
              </div>
            ) : (
              <Button variant="light" size="lg" className="mt-6 w-full" loading={loading} onClick={upgrade}>Upgrade to Premium</Button>
            )}
          </CardContent>
        </Card>
      </div>

      <h2 className="mb-4 mt-12 text-3xl font-semibold">Payment history</h2>
      {tx.data && tx.data.length ? (
        <TableShell>
          <thead><tr><Th>Date</Th><Th>Plan</Th><Th>Amount</Th><Th>Status</Th></tr></thead>
          <tbody>{tx.data.map((t) => (<tr key={t._id}><Td>{formatDate(t.createdAt)}</Td><Td className="capitalize">{t.plan}</Td><Td className="font-semibold">{formatPrice(t.amount, t.currency.toUpperCase())}</Td><Td><StatusBadge status={t.status} /></Td></tr>))}</tbody>
        </TableShell>
      ) : <p className="text-sm text-muted-foreground">No payments yet.</p>}

      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} onConfirm={cancel} loading={loading} title="Cancel Premium?" description="You keep Premium until the end of the current billing period, then your account returns to the Free plan." confirmLabel="Cancel subscription" />
    </>
  );
}
