"use client";

import Image from "next/image";
import { useState } from "react";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

/** next/image with a graceful placeholder if the remote image fails. Parent must be `relative`. */
export function SmartImage({ src, alt, className, sizes = "(min-width:1024px) 33vw, 100vw", priority }: {
  src?: string | null; alt: string; className?: string; sizes?: string; priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={cn("absolute inset-0 grid place-items-center bg-gradient-to-br from-blush to-[#e9d5e6]", className)}>
        <Heart className="size-8 text-primary/40" aria-hidden />
      </div>
    );
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={cn("object-cover", className)} onError={() => setFailed(true)} />;
}
