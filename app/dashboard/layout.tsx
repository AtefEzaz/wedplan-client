"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  BadgeCheck, CalendarCheck, CalendarHeart, CreditCard, Crown, LayoutDashboard, Menu, Package, PlusCircle,
  Receipt, Settings, ShieldAlert, UsersRound, X, type LucideIcon,
} from "lucide-react";
import { Avatar } from "@/components/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/states";
import { useCurrentUser } from "@/hooks/use-current-user";
import { clearToken } from "@/lib/api";
import { signOut } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icon: LucideIcon; exact?: boolean };

const nav = (base: string): Record<string, Item[]> => ({
  vendor: [
    { href: base, label: "Overview", icon: LayoutDashboard, exact: true },
    { href: `${base}/services`, label: "My Services", icon: Package },
    { href: `${base}/services/new`, label: "Add Service", icon: PlusCircle },
    { href: `${base}/bookings`, label: "Booking Requests", icon: CalendarCheck },
    { href: `${base}/subscription`, label: "Subscription", icon: Crown },
    { href: `${base}/profile`, label: "Profile Settings", icon: Settings },
  ],
  customer: [
    { href: base, label: "Overview", icon: LayoutDashboard, exact: true },
    { href: `${base}/bookings`, label: "My Bookings", icon: CalendarHeart },
    { href: `${base}/profile`, label: "Profile Settings", icon: Settings },
  ],
  admin: [
    { href: base, label: "Overview", icon: LayoutDashboard, exact: true },
    { href: `${base}/users`, label: "Manage Users", icon: UsersRound },
    { href: `${base}/services`, label: "Manage Services", icon: Package },
    { href: `${base}/transactions`, label: "Transactions", icon: Receipt },
    { href: `${base}/profile`, label: "Profile Settings", icon: Settings },
  ],
});

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, isPending } = useCurrentUser();
  const router = useRouter();
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);

  const base = dashboardPath(user?.role);
  const inOwnArea = pathname === base || pathname.startsWith(`${base}/`);

  useEffect(() => {
    if (isPending) return;
    if (!user) router.replace(`/signin?redirect=${encodeURIComponent(pathname)}`);
    else if (!inOwnArea) router.replace(base); // role guard: other roles' dashboards redirect home
  }, [isPending, user, inOwnArea, base, pathname, router]);
  useEffect(() => setDrawer(false), [pathname]);

  if (isPending || !user || !inOwnArea) return <PageLoader label="Loading your dashboard" />;

  if (user.isBlocked) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <ShieldAlert className="size-12 text-destructive" />
        <h1 className="mt-4 text-4xl font-semibold">Account blocked</h1>
        <p className="mt-2 text-muted-foreground">Your account has been blocked by an administrator.</p>
        <Button className="mt-6" onClick={() => signOut({ fetchOptions: { onSuccess: () => { clearToken(); router.push("/"); } } })}>Sign out</Button>
      </div>
    );
  }

  const items = nav(base)[user.role] ?? nav(base).customer;
  const isActive = (i: Item) => (i.exact ? pathname === i.href : pathname === i.href || (pathname.startsWith(i.href + "/") && !items.some((o) => o !== i && o.href.length > i.href.length && pathname.startsWith(o.href))));

  const Sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border p-5">
        <Avatar src={user.image} name={user.name} className="size-11" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <Badge tone={user.role === "admin" ? "brass" : "plum"} className="mt-0.5 capitalize">{user.role}{user.role === "vendor" && user.subscriptionPlan === "premium" && <BadgeCheck className="size-3" />}</Badge>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-3" aria-label="Dashboard">
        {items.map((i) => (
          <Link key={i.href} href={i.href} className={cn("flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors", isActive(i) ? "bg-primary text-primary-foreground" : "text-foreground/75 hover:bg-muted")}>
            <i.icon className="size-4" /> {i.label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-border p-3">
        <Link href="/services" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-muted-foreground hover:bg-muted"><CreditCard className="hidden" />Browse services</Link>
      </div>
    </div>
  );

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-[88rem]">
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 border-r border-border bg-card lg:block">{Sidebar}</aside>
      <div className="min-w-0 flex-1">
        <div className="sticky top-16 z-30 flex items-center gap-3 border-b border-border bg-background/90 px-4 py-2.5 backdrop-blur lg:hidden">
          <Button variant="outline" size="sm" onClick={() => setDrawer(true)}><Menu className="size-4" /> Menu</Button>
          <span className="text-sm font-medium capitalize text-muted-foreground">{user.role} dashboard</span>
        </div>
        <div className="p-4 sm:p-8">{children}</div>
      </div>
      <AnimatePresence>
        {drawer && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div className="absolute inset-0 bg-[#221b26]/55" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.div className="absolute inset-y-0 left-0 w-72 bg-card shadow-2xl" initial={{ x: -288 }} animate={{ x: 0 }} exit={{ x: -288 }} transition={{ duration: 0.22 }}>
              <Button variant="ghost" size="icon" className="absolute right-3 top-3" onClick={() => setDrawer(false)} aria-label="Close menu"><X className="size-4" /></Button>
              {Sidebar}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
