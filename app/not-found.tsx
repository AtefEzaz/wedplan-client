import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <p className="font-serif text-8xl font-semibold text-primary/25">404</p>
      <h1 className="mt-2 text-4xl font-semibold">This page could not be found</h1>
      <p className="mt-3 text-muted-foreground">The link may be broken or the page may have moved.</p>
      <Link href="/" className={buttonVariants({ className: "mt-7" })}>Back to home</Link>
    </div>
  );
}
