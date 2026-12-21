import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const formatPrice = (n: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: n % 1 ? 2 : 0,
  }).format(n);

/** Event dates are stored as UTC midnight, so they are displayed in UTC. */
export const formatDate = (d: string | Date, utc = false) =>
  new Date(d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...(utc ? { timeZone: "UTC" } : {}),
  });

export const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("") || "?";

/** Only allow same-site relative redirects after sign in. */
export const safeRedirect = (
  value: string | null | undefined,
  fallback = "/dashboard",
) =>
  value && value.startsWith("/") && !value.startsWith("//") ? value : fallback;
