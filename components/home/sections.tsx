"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, CalendarCheck, CreditCard, Search, ShieldCheck, Sparkles, UsersRound, BadgeCheck, Heart } from "lucide-react";
import { SmartImage } from "@/components/smart-image";
import { ServiceCard, ServiceCardSkeleton } from "@/components/service-card";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { useFetch } from "@/hooks/use-fetch";
import { CATEGORIES, CATEGORY_META, unsplash } from "@/lib/constants";
import type { Paginated, Service } from "@/lib/types";

const reveal = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-60px" }, transition: { duration: 0.5, ease: "easeOut" as const } };

export function Hero() {
  const arches = [
    { photo: "photo-1519741497674-611481863552", cls: "mt-14", delay: 0.15 },
    { photo: "photo-1465495976277-4387d4b0b4c6", cls: "mt-0", delay: 0.3 },
    { photo: "photo-1519225421980-715cb0215aed", cls: "mt-20", delay: 0.45 },
  ];
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-10 h-full bg-[radial-gradient(ellipse_at_80%_20%,#f4dfe2_0%,transparent_55%)]" />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:pb-28 lg:pt-20">
        <div>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
            className="text-5xl font-semibold leading-[1.02] sm:text-6xl lg:text-[5.4rem]">
            Find the people who will make your wedding day feel like yours.
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25, duration: 0.7 }} className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            Browse photographers, venues, florists, caterers and stylists from approved local vendors. Compare prices, send a booking request, and track every reply in one place.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-9 flex flex-wrap items-center gap-4">
            <Link href="/services" className={buttonVariants({ size: "lg" })}>Explore Wedding Services <ArrowRight className="size-4" /></Link>
            <Link href="/signup" className={buttonVariants({ size: "lg", variant: "outline" })}>Join as a vendor</Link>
          </motion.div>
          <motion.ul initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-success" /> Every listing reviewed by an admin</li>
            <li className="flex items-center gap-2"><BadgeCheck className="size-4 text-brass" /> Premium-verified vendors</li>
          </motion.ul>
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-5" aria-hidden>
          {arches.map((a) => (
            <motion.div key={a.photo} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: a.delay, duration: 0.8, ease: "easeOut" }} className={a.cls}>
              <div className="relative aspect-[3/5] overflow-hidden rounded-t-full border-[6px] border-white bg-blush shadow-[0_18px_50px_-20px_rgba(74,31,77,0.45)]">
                <SmartImage src={unsplash(a.photo, 700)} alt="" sizes="(min-width:1024px) 14vw, 30vw" priority />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({ title, text, action }: { title: string; text?: string; action?: { href: string; label: string } }) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-4xl font-semibold sm:text-5xl">{title}</h2>
        {text && <p className="mt-3 max-w-xl text-muted-foreground">{text}</p>}
      </div>
      {action && <Link href={action.href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">{action.label} <ArrowRight className="size-4" /></Link>}
    </div>
  );
}

export function FeaturedServices() {
  const { data, loading, error, reload } = useFetch<Paginated<Service>>("/services?limit=6&sort=newest", { auth: false });
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading title="Featured wedding services" text="Freshly approved vendors, ready to take your booking request." action={{ href: "/services", label: "See all services" }} />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <ServiceCardSkeleton key={i} />)}</div>
      ) : data && data.items.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((s, i) => (
            <motion.div key={s._id} {...reveal} transition={{ ...reveal.transition, delay: (i % 3) * 0.08 }}><ServiceCard service={s} /></motion.div>
          ))}
        </div>
      ) : (
        <EmptyState icon={Heart} title="No services published yet" description="Approved services will appear here as soon as vendors publish them." />
      )}
    </section>
  );
}

export function Categories() {
  const { data } = useFetch<{ name: string; count: number }[]>("/categories", { auth: false });
  const counts = Object.fromEntries((data ?? []).map((c) => [c.name, c.count]));
  return (
    <section className="bg-muted/60 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title="Start with what you need first" text="Every category is a curated set of approved vendors." />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((name, i) => {
            const meta = CATEGORY_META[name];
            return (
              <motion.div key={name} {...reveal} transition={{ ...reveal.transition, delay: (i % 3) * 0.07 }}>
                <Link href={`/services?category=${encodeURIComponent(name)}`} className="group relative flex h-56 items-end overflow-hidden rounded-2xl bg-primary">
                  <SmartImage src={unsplash(meta.photo, 900)} alt="" className="opacity-80 transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#220f27]/90 via-[#220f27]/30 to-transparent" />
                  <div className="relative flex w-full items-end justify-between gap-3 p-5 text-white">
                    <div>
                      <meta.icon className="mb-2 size-5 text-white/80" aria-hidden />
                      <h3 className="font-serif text-2xl font-semibold leading-tight">{name}</h3>
                      <p className="mt-0.5 text-sm text-white/75">{meta.blurb}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">{counts[name] ?? 0} listed</span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const reasons = [
  { icon: ShieldCheck, title: "Reviewed before it goes live", text: "Admins approve every service. Rejected listings are never shown to couples." },
  { icon: CalendarCheck, title: "One request, one clear answer", text: "Vendors accept or reject each request once, and you see the status update in your dashboard." },
  { icon: UsersRound, title: "Built for couples and vendors", text: "Customers plan, vendors manage services and requests, and neither can see the other's private tools." },
  { icon: CreditCard, title: "Secure vendor subscriptions", text: "Premium is unlocked only after Stripe confirms payment, so verified badges mean something." },
];

export function WhyChoose() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <motion.div {...reveal} className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-4xl font-semibold sm:text-5xl">Why choose WedPlan?</h2>
          <p className="mt-4 max-w-md text-muted-foreground">Wedding planning is full of messages that get lost and prices that change. WedPlan keeps the important parts in one place and verifies them for you.</p>
        </motion.div>
        <ul className="divide-y divide-border border-y border-border">
          {reasons.map((r) => (
            <motion.li key={r.title} {...reveal} className="flex gap-5 py-7">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-blush text-primary"><r.icon className="size-5" /></span>
              <div>
                <h3 className="font-serif text-2xl font-semibold">{r.title}</h3>
                <p className="mt-1.5 text-muted-foreground">{r.text}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const steps = [
  { icon: Search, title: "Browse and compare", text: "Filter by category and location, then sort by price to find vendors within your budget." },
  { icon: CalendarCheck, title: "Send a booking request", text: "Share your event date, location and a message. The vendor replies from their dashboard." },
  { icon: Sparkles, title: "Plan with confidence", text: "Track every request, cancel while it is pending, and move on once it is accepted." },
];

export function HowItWorks() {
  return (
    <section className="bg-[#2a1630] py-20 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="max-w-xl text-4xl font-semibold sm:text-5xl">How WedPlan works</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3">
          {steps.map((s, i) => (
            <motion.li key={s.title} {...reveal} transition={{ ...reveal.transition, delay: i * 0.1 }} className="relative border-t border-white/20 pt-6">
              <span className="absolute -top-3.5 left-0 grid size-7 place-items-center rounded-full bg-brass text-xs font-bold text-white">{i + 1}</span>
              <s.icon className="size-6 text-white/70" aria-hidden />
              <h3 className="mt-4 font-serif text-2xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-white/70">{s.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <motion.div {...reveal} className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-blush px-8 py-12 sm:px-12 md:flex-row md:items-center">
        <div>
          <h2 className="text-4xl font-semibold sm:text-5xl">Offer wedding services?</h2>
          <p className="mt-3 max-w-lg text-foreground/70">Create a vendor profile, publish up to three services for free, and upgrade to Premium when you are ready to grow.</p>
        </div>
        <Link href="/signup" className={buttonVariants({ size: "lg" })}>Become a vendor</Link>
      </motion.div>
    </section>
  );
}
