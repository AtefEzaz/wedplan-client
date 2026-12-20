"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/navbar";
import { CATEGORIES } from "@/lib/constants";

const social = [
  { label: "Facebook", href: "https://facebook.com" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "X", href: "https://x.com" },
  { label: "LinkedIn", href: "https://linkedin.com" },
];

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/dashboard")) return null;
  return (
    <footer className="bg-[#2a1630] text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr] lg:px-8">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
            WedPlan connects couples with trusted wedding vendors, so planning feels less like a project and more like a celebration.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {social.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-medium transition-colors hover:border-white/60 hover:text-white">{s.label}</a>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-serif text-xl text-white">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li><Link href="/services" className="hover:text-white">Browse Services</Link></li>
            <li><Link href="/signin" className="hover:text-white">Sign In</Link></li>
            <li><Link href="/signup" className="hover:text-white">Create an account</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-serif text-xl text-white">Categories</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c}><Link href={`/services?category=${encodeURIComponent(c)}`} className="hover:text-white">{c}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-serif text-xl text-white">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-white/50" /> Bashundhara R/A, Dhaka 1229, Bangladesh</li>
            <li className="flex gap-2.5"><Phone className="mt-0.5 size-4 shrink-0 text-white/50" /> +880 1700-000000</li>
            <li className="flex gap-2.5"><Mail className="mt-0.5 size-4 shrink-0 text-white/50" /> hello@wedplan.com</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">© {new Date().getFullYear()} WedPlan. All rights reserved.</div>
    </footer>
  );
}
