import {
  Camera,
  Flower2,
  Landmark,
  Shirt,
  Sparkles,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";

export const CATEGORIES = [
  "Photography & Videography",
  "Wedding Venues",
  "Decoration & Florist",
  "Catering Services",
  "Makeup & Styling",
  "Wedding Fashion",
] as const;

export const CATEGORY_META: Record<
  string,
  { icon: LucideIcon; blurb: string; photo: string }
> = {
  "Photography & Videography": {
    icon: Camera,
    blurb: "Candid stories, cinematic films",
    photo: "photo-1519741497674-611481863552",
  },
  "Wedding Venues": {
    icon: Landmark,
    blurb: "Gardens, halls and resorts",
    photo: "photo-1519225421980-715cb0215aed",
  },
  "Decoration & Florist": {
    icon: Flower2,
    blurb: "Stages, florals and lighting",
    photo: "photo-1478146896981-b80fe463b330",
  },
  "Catering Services": {
    icon: UtensilsCrossed,
    blurb: "Menus your guests will remember",
    photo: "photo-1511795409834-ef04bbd61622",
  },
  "Makeup & Styling": {
    icon: Sparkles,
    blurb: "Bridal looks, trial included",
    photo: "photo-1465495976277-4387d4b0b4c6",
  },
  "Wedding Fashion": {
    icon: Shirt,
    blurb: "Bridal wear and sherwanis",
    photo: "photo-1469371670807-013ccf25f16a",
  },
};

export const unsplash = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const dashboardPath = (role?: string) =>
  `/dashboard/${role === "admin" || role === "vendor" ? role : "customer"}`;
