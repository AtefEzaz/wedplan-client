import Link from "next/link";
import { BadgeCheck, MapPin } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { SmartImage } from "@/components/smart-image";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";
import type { Service } from "@/lib/types";

export function ServiceCard({ service }: { service: Service }) {
  const vendorName = service.vendor?.businessName || service.vendor?.name || "WedPlan vendor";
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
      <Link href={`/services/${service._id}`} className="relative block aspect-[4/3] overflow-hidden bg-muted" tabIndex={-1} aria-hidden>
        <SmartImage src={service.images?.[0]} alt="" className="transition-transform duration-500 group-hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <Badge tone="plum" className="w-fit">{service.category}</Badge>
        <h3 className="mt-3 line-clamp-2 font-serif text-[1.35rem] font-semibold leading-snug">{service.serviceName}</h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="size-3.5" /> {service.location}</p>
        <div className="mt-4 flex items-center gap-2.5 text-sm">
          <Avatar src={service.vendor?.image} name={vendorName} className="size-7 text-[10px]" />
          <span className="truncate font-medium">{vendorName}</span>
          {service.vendor?.isPremium && <BadgeCheck className="size-4 shrink-0 text-brass" aria-label="Premium vendor" />}
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <p className="font-serif text-2xl font-semibold text-primary">{formatPrice(service.price)}</p>
          <Link href={`/services/${service._id}`} className={buttonVariants({ size: "sm" })}>View Details</Link>
        </div>
      </div>
    </article>
  );
}

export function ServiceCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <Skeleton className="aspect-[4/3] rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-5 w-28" /><Skeleton className="h-7 w-4/5" /><Skeleton className="h-4 w-1/2" />
        <div className="flex items-center justify-between pt-4"><Skeleton className="h-8 w-20" /><Skeleton className="h-8 w-28 rounded-full" /></div>
      </div>
    </div>
  );
}
