"use client";
// Loads your notification and privacy choices once for the settings pages, and saves one change at a time.
import { useEffect } from "react";
import { toast } from "sonner";
import { useUser } from "@/lib/store/zustand/user";
import { usePrefs, type Prefs } from "@/lib/prefs";

export function usePrefsPage() {
  const { user } = useUser();
  const { prefs, load, save } = usePrefs();
  useEffect(() => {
    if (user?.id) load(user.id);
  }, [user?.id, load]);
  const change = (patch: Partial<Prefs>) => save(patch).catch(() => toast.error("Couldn't save that. Try again."));
  return { prefs, change };
}
