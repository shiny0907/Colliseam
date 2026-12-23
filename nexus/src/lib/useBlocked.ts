"use client";
// The people you can't see or reach because of a block (either way), for filtering lists in the browser.
// Loaded once a page; blocking or unblocking someone fires "colliseam:blocks" and every list updates.
import { useEffect, useState } from "react";
import { useUser } from "@/lib/store/zustand/user";
import { blockedIds } from "@/lib/social";

export const BLOCKS_EVENT = "colliseam:blocks";

let cache: { me: string; ids: Promise<Set<string>> } | null = null;
const load = (me: string, fresh = false) => {
  if (fresh || !cache || cache.me !== me) cache = { me, ids: blockedIds(me) };
  return cache.ids;
};

export function useBlocked() {
  const me = useUser((s) => s.user?.id);
  const [ids, setIds] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!me) return;
    let live = true;
    load(me).then((s) => live && setIds(s));
    const again = () => load(me, true).then((s) => live && setIds(s));
    window.addEventListener(BLOCKS_EVENT, again);
    return () => {
      live = false;
      window.removeEventListener(BLOCKS_EVENT, again);
    };
  }, [me]);
  return ids;
}
