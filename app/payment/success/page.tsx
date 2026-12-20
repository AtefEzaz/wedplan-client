"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ErrorState, PageLoader } from "@/components/ui/states";
import { useCurrentUser } from "@/hooks/use-current-user";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { Me } from "@/lib/types";

interface SessionInfo { status: string; paymentStatus: string; amount: number; currency: string; premiumActive: boolean }

function Success() {
  const sessionId = useSearchParams().get("session_id");
  const { user, isPending } = useCurrentUser();
  const [info, setInfo] = useState<SessionInfo | null>(null);
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !sessionId) return;
    let stop = false;
    (async () => {
      try {
        setInfo(await api<SessionInfo>(`/payments/session/${sessionId}`));
        // Ask the server to confirm the payment with Stripe (works without a webhook, e.g. on localhost)
        if (!sessionId!.startsWith("cs_mock_")) await api("/payments/verify", { method: "POST", body: { sessionId } }).catch((e: Error) => { setError(e.message); throw e; });
        // Premium is switched on by the server after Stripe confirms the payment, never by this page — so wait for it.
        for (let i = 0; i < 12 && !stop; i++) {
          const me = await api<Me>("/me");
          if (me.isPremium) { setActive(true); return; }
          await new Promise((r) => setTimeout(r, 2000));
        }
      } catch (e) {
        if (!stop) setError((e as Error).message);
      }
    })();
    return () => { stop = true; };
  }, [user, sessionId]);

  if (isPending) return <PageLoader />;
  if (!user) return <ErrorState message="Please sign in to view this payment." />;
  if (!sessionId || error) return <div className="mx-auto max-w-xl px-4 py-20"><ErrorState message={error ?? "No payment session was found."} /></div>;

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <CheckCircle2 className="size-16 text-success" aria-hidden />
      <h1 className="mt-5 text-5xl font-semibold">Payment received</h1>
      <p className="mt-3 text-muted-foreground">
        {info ? <>Thank you. We received {formatPrice(info.amount, info.currency.toUpperCase())} for WedPlan Premium.</> : "Confirming your payment…"}
      </p>
      <div className="mt-6 flex items-center gap-2.5 rounded-full bg-muted px-5 py-2.5 text-sm font-medium" role="status">
        {active ? <><CheckCircle2 className="size-4 text-success" /> Premium is now active on your account</> : <><Loader2 className="size-4 animate-spin" /> Activating Premium after Stripe confirms the payment…</>}
      </div>
      <Link href="/dashboard/vendor/subscription" className={buttonVariants({ className: "mt-8" })}>Go to subscription</Link>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return <Suspense><Success /></Suspense>;
}
