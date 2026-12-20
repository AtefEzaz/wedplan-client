import Link from "next/link";
import { XCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <XCircle className="size-16 text-muted-foreground" aria-hidden />
      <h1 className="mt-5 text-5xl font-semibold">Payment cancelled</h1>
      <p className="mt-3 text-muted-foreground">No charge was made. You can upgrade to Premium whenever you are ready.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/dashboard/vendor/subscription" className={buttonVariants()}>Back to subscription</Link>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>Home</Link>
      </div>
    </div>
  );
}
