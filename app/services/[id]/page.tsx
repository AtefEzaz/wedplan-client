"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, BadgeCheck, CalendarHeart, Info, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/avatar";
import { SmartImage } from "@/components/smart-image";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { FieldError, Input, Label, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { ErrorState, PageLoader } from "@/components/ui/states";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useFetch } from "@/hooks/use-fetch";
import { api } from "@/lib/api";
import { cn, formatPrice } from "@/lib/utils";
import type { Service } from "@/lib/types";

export default function ServiceDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const { user, isPending } = useCurrentUser();
  const { data: service, loading, error, reload } = useFetch<Service>(user ? `/services/${id}` : null, { auth: false });
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);

  // Private route: send visitors to sign in and bring them back afterwards
  useEffect(() => {
    if (!isPending && !user) router.replace(`/signin?redirect=${encodeURIComponent(pathname)}`);
  }, [isPending, user, router, pathname]);

  if (isPending || !user) return <PageLoader />;
  if (loading && !service) {
    return (
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:px-8">
        <Skeleton className="aspect-[4/3]" /><div className="space-y-4"><Skeleton className="h-10 w-3/4" /><Skeleton className="h-5 w-1/2" /><Skeleton className="h-40" /></div>
      </div>
    );
  }
  if (error || !service) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20">
        <ErrorState message={error ?? "Service not found"} onRetry={reload} />
        <div className="mt-6 text-center"><Link href="/services" className={buttonVariants({ variant: "outline" })}>Back to services</Link></div>
      </div>
    );
  }

  const vendorName = service.vendor?.businessName || service.vendor?.name || "WedPlan vendor";
  const isOwner = service.vendorId === user.id;
  const blockReason =
    user.role === "admin" ? "Admins cannot submit customer booking requests."
    : isOwner ? "You cannot book your own service."
    : user.role === "vendor" ? "Vendor accounts cannot book services. Sign in with a customer account to send a request."
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/services" className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> All services</Link>
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-muted">
            <SmartImage src={service.images[active]} alt={service.serviceName} priority sizes="(min-width:1024px) 55vw, 100vw" />
          </div>
          {service.images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-3">
              {service.images.map((src, i) => (
                <button key={src} onClick={() => setActive(i)} aria-label={`Show image ${i + 1}`}
                  className={cn("relative aspect-square cursor-pointer overflow-hidden rounded-xl border-2 transition-colors", i === active ? "border-primary" : "border-transparent opacity-70 hover:opacity-100")}>
                  <SmartImage src={src} alt="" sizes="120px" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <Badge tone="plum">{service.category}</Badge>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">{service.serviceName}</h1>
          <p className="mt-3 flex items-center gap-1.5 text-muted-foreground"><MapPin className="size-4" /> {service.location}</p>
          <p className="mt-6 font-serif text-4xl font-semibold text-primary">{formatPrice(service.price)}</p>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
            <Avatar src={service.vendor?.image} name={vendorName} className="size-12" />
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 font-semibold">{vendorName}{service.vendor?.isPremium && <BadgeCheck className="size-4 text-brass" aria-label="Premium vendor" />}</p>
              <p className="text-sm text-muted-foreground">{service.vendor?.isPremium ? "Premium verified vendor" : "WedPlan vendor"}</p>
            </div>
          </div>

          <h2 className="mt-8 text-2xl font-semibold">About this service</h2>
          <p className="mt-2 whitespace-pre-line leading-relaxed text-muted-foreground">{service.description}</p>

          <div className="mt-8 rounded-2xl bg-blush/60 p-5">
            {blockReason ? (
              <p className="flex gap-2.5 text-sm text-foreground/80"><Info className="mt-0.5 size-4 shrink-0 text-primary" /> {blockReason}</p>
            ) : (
              <>
                <p className="text-sm text-foreground/75">Send a request with your date and location. The vendor will accept or decline from their dashboard.</p>
                <Button size="lg" className="mt-4 w-full" onClick={() => setOpen(true)}><CalendarHeart className="size-4" /> Request booking</Button>
              </>
            )}
          </div>
        </div>
      </div>
      <BookingModal open={open} onClose={() => setOpen(false)} service={service} />
    </div>
  );
}

function BookingModal({ open, onClose, service }: { open: boolean; onClose: () => void; service: Service }) {
  const router = useRouter();
  const [form, setForm] = useState({ eventDate: "", eventLocation: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.eventDate || form.eventDate < tomorrow) next.eventDate = "Choose a future event date";
    if (form.eventLocation.trim().length < 3) next.eventLocation = "Enter the event location";
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    try {
      await api("/bookings", { method: "POST", body: { serviceId: service._id, ...form } });
      toast.success("Booking request sent. The vendor will respond soon.");
      onClose();
      router.push("/dashboard/customer/bookings");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Request a booking" description={service.serviceName}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <Label htmlFor="date">Event date</Label>
          <Input id="date" type="date" min={tomorrow} value={form.eventDate} aria-invalid={!!errors.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
          <FieldError message={errors.eventDate} />
        </div>
        <div>
          <Label htmlFor="loc">Event location</Label>
          <Input id="loc" placeholder="Venue name and city" value={form.eventLocation} aria-invalid={!!errors.eventLocation} onChange={(e) => setForm({ ...form, eventLocation: e.target.value })} />
          <FieldError message={errors.eventLocation} />
        </div>
        <div>
          <Label htmlFor="msg">Additional message</Label>
          <Textarea id="msg" placeholder="Guest count, preferences, questions…" maxLength={1000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button type="submit" loading={loading}>Send request</Button>
        </div>
      </form>
    </Modal>
  );
}
