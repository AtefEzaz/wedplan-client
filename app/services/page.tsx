"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowDownUp, SearchX, Search, X } from "lucide-react";
import { Pagination } from "@/components/pagination";
import { ServiceCard, ServiceCardSkeleton } from "@/components/service-card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useFetch } from "@/hooks/use-fetch";
import { CATEGORIES } from "@/lib/constants";
import type { Paginated, Service } from "@/lib/types";

function Browse() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const search = params.get("search") ?? "";
  const [text, setText] = useState(search);

  const setParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(updates)) (v ? next.set(k, v) : next.delete(k));
    if (!("page" in updates)) next.delete("page");
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  };

  // Debounce the search box
  useEffect(() => {
    if (text === search) return;
    const t = setTimeout(() => setParam({ search: text.trim() || null }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  useEffect(() => setText(search), [search]);

  const query = new URLSearchParams();
  for (const k of ["search", "category", "location", "sort", "page", "minPrice", "maxPrice"]) if (params.get(k)) query.set(k, params.get(k)!);
  query.set("limit", "9");

  const { data, loading, error, reload } = useFetch<Paginated<Service>>(`/services?${query.toString()}`, { auth: false });
  const { data: locations } = useFetch<string[]>("/locations", { auth: false });
  const filtered = ["search", "category", "location", "minPrice", "maxPrice"].some((k) => params.get(k));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-5xl font-semibold sm:text-6xl">Browse wedding services</h1>
        <p className="mt-3 text-muted-foreground">Search approved vendors by name, category or city, and sort by price to match your budget.</p>
      </div>

      <div className="mt-8 grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr_auto]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search services" placeholder="Search by service name…" className="pl-10" value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <Select aria-label="Category" value={params.get("category") ?? ""} onChange={(e) => setParam({ category: e.target.value || null })}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </Select>
        <Select aria-label="Location" value={params.get("location") ?? ""} onChange={(e) => setParam({ location: e.target.value || null })}>
          <option value="">All locations</option>
          {(locations ?? []).map((l) => <option key={l}>{l}</option>)}
        </Select>
        <div className="relative">
          <ArrowDownUp className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Select aria-label="Sort by" className="pl-10" value={params.get("sort") ?? "newest"} onChange={(e) => setParam({ sort: e.target.value === "newest" ? null : e.target.value })}>
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </Select>
        </div>
        {filtered && <Button variant="ghost" onClick={() => router.replace(pathname)}><X className="size-4" /> Clear</Button>}
      </div>

      <div className="mt-8" aria-live="polite">
        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : loading && !data ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <ServiceCardSkeleton key={i} />)}</div>
        ) : data && data.items.length ? (
          <>
            <p className="mb-4 text-sm text-muted-foreground">{data.total} service{data.total === 1 ? "" : "s"} found</p>
            <div className={`grid gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3 ${loading ? "opacity-60" : ""}`}>
              {data.items.map((s) => <ServiceCard key={s._id} service={s} />)}
            </div>
            <Pagination page={data.page} pages={data.pages} onChange={(p) => { setParam({ page: String(p) }); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
          </>
        ) : (
          <EmptyState icon={SearchX} title="No services match your search" description="Try a different keyword, or clear the filters to see every approved service." />
        )}
      </div>
    </div>
  );
}

export default function ServicesPage() {
  return <Suspense><Browse /></Suspense>;
}
