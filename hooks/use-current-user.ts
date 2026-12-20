"use client";

import { useSession } from "@/lib/auth-client";
import type { AppUser } from "@/lib/types";

export function useCurrentUser() {
  const { data, isPending } = useSession();
  return { user: (data?.user as unknown as AppUser | undefined) ?? null, isPending };
}
