"use client";

import Image from "next/image";
import { useState } from "react";
import { cn, initials } from "@/lib/utils";

export function Avatar({ src, name, className }: { src?: string | null; name?: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={cn("relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-blush text-xs font-bold text-primary", className)}>
      {src && !failed ? (
        <Image src={src} alt={name ?? "Avatar"} fill sizes="64px" className="object-cover" onError={() => setFailed(true)} />
      ) : (
        initials(name)
      )}
    </span>
  );
}
