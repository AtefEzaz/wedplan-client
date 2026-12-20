"use client";

import { useEffect, useMemo, useRef } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Props {
  urls: string[];
  files: File[];
  onChange: (urls: string[], files: File[]) => void;
  max?: number;
  className?: string;
}

/** Collects already-uploaded URLs and new local files. Files are uploaded when the form is submitted. */
export function ImagePicker({ urls, files, onChange, max = 4, className }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p)), [previews]);
  const total = urls.length + files.length;

  function add(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      if (!f.type.startsWith("image/")) { toast.error(`${f.name} is not an image`); continue; }
      if (f.size > 5 * 1024 * 1024) { toast.error(`${f.name} is larger than 5 MB`); continue; }
      if (urls.length + next.length >= max) { toast.error(`You can add up to ${max} images`); break; }
      next.push(f);
    }
    onChange(urls, next);
    if (input.current) input.current.value = "";
  }

  return (
    <div className={cn("grid grid-cols-3 gap-3 sm:grid-cols-4", className)}>
      {urls.map((u, i) => (
        <Tile key={u} src={u} onRemove={() => onChange(urls.filter((_, j) => j !== i), files)} />
      ))}
      {previews.map((p, i) => (
        <Tile key={p} src={p} onRemove={() => onChange(urls, files.filter((_, j) => j !== i))} />
      ))}
      {total < max && (
        <button type="button" onClick={() => input.current?.click()}
          className="grid aspect-square cursor-pointer place-items-center rounded-xl border border-dashed border-border bg-muted/50 text-muted-foreground transition-colors hover:border-primary hover:text-primary">
          <span className="flex flex-col items-center gap-1 text-xs font-medium"><ImagePlus className="size-5" /> Add image</span>
        </button>
      )}
      <input ref={input} type="file" accept="image/*" multiple={max > 1} hidden onChange={(e) => add(e.target.files)} />
    </div>
  );
}

function Tile({ src, onRemove }: { src: string; onRemove: () => void }) {
  return (
    <div className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-muted">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="size-full object-cover" />
      <button type="button" onClick={onRemove} aria-label="Remove image"
        className="absolute right-1.5 top-1.5 grid size-6 cursor-pointer place-items-center rounded-full bg-black/60 text-white opacity-90 hover:bg-black/80">
        <X className="size-3.5" />
      </button>
    </div>
  );
}
