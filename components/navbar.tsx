"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, LayoutDashboard, LogOut, Menu, Settings, X } from "lucide-react";
import { toast } from "sonner";
import { Avatar } from "@/components/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/use-current-user";
import { clearToken } from "@/lib/api";
import { signOut } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Logo({ light }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="WedPlan home">
      <svg viewBox="0 0 32 32" className={cn("size-8", light ? "text-white" : "text-primary")} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <path d="M6 29V14a10 10 0 0 1 20 0v15" /><path d="M11 29V15a5 5 0 0 1 10 0v14" />
        <circle cx="16" cy="6" r="1.6" fill="currentColor" stroke="none" />
      </svg>
      <span className={cn("font-serif text-2xl font-bold tracking-tight", light ? "text-white" : "text-foreground")}>WedPlan</span>
    </Link>
  );
}

const links = [{ href: "/", label: "Home" }, { href: "/services", label: "Browse Services" }];

export function Navbar() {
  const { user, isPending } = useCurrentUser();
  const pathname = usePathname();
  const router = useRouter();
  const [mobile, setMobile] = useState(false);
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { setMobile(false); setMenu(false); }, [pathname]);
  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setMenu(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  async function logout() {
    await signOut({ fetchOptions: { onSuccess: () => { clearToken(); toast.success("You have been signed out"); router.push("/"); } } });
  }

  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const base = dashboardPath(user?.role);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className={cn("rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-muted", active(l.href) ? "bg-blush text-primary" : "text-foreground/75")}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isPending ? (
            <div className="size-9 animate-pulse rounded-full bg-muted" aria-hidden />
          ) : user ? (
            <div className="relative" ref={ref}>
              <button onClick={() => setMenu((v) => !v)} aria-expanded={menu} aria-haspopup="menu"
                className="flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 transition-colors hover:bg-muted">
                <Avatar src={user.image} name={user.name} />
                <span className="hidden max-w-28 truncate text-sm font-medium sm:block">{user.name}</span>
                <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", menu && "rotate-180")} />
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div role="menu" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
                    <div className="flex items-center gap-3 border-b border-border p-4">
                      <Avatar src={user.image} name={user.name} className="size-11" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                        <Badge tone="plum" className="mt-1 capitalize">{user.role}</Badge>
                      </div>
                    </div>
                    <div className="p-1.5">
                      <Link role="menuitem" href={base} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm hover:bg-muted"><LayoutDashboard className="size-4" /> Dashboard</Link>
                      <Link role="menuitem" href={`${base}/profile`} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm hover:bg-muted"><Settings className="size-4" /> Profile Settings</Link>
                      <button role="menuitem" onClick={logout} className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-destructive hover:bg-destructive/5"><LogOut className="size-4" /> Logout</button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/signin" className={buttonVariants({ variant: "ghost" })}>Sign In</Link>
              <Link href="/signup" className={buttonVariants()}>Sign Up</Link>
            </div>
          )}
          <button className="grid size-9 cursor-pointer place-items-center rounded-full hover:bg-muted md:hidden" onClick={() => setMobile((v) => !v)} aria-label="Toggle menu" aria-expanded={mobile}>
            {mobile ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobile && (
          <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-border bg-background md:hidden" aria-label="Mobile">
            <div className="flex flex-col gap-1 p-4">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className={cn("rounded-xl px-4 py-3 text-sm font-medium", active(l.href) ? "bg-blush text-primary" : "hover:bg-muted")}>{l.label}</Link>
              ))}
              {!user && !isPending && (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <Link href="/signin" className={buttonVariants({ variant: "outline" })}>Sign In</Link>
                  <Link href="/signup" className={buttonVariants()}>Sign Up</Link>
                </div>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
