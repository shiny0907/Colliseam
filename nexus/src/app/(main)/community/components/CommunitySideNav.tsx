"use client";

import { fetchTagCounts } from "@/lib/api/tagCounts";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Hash, TrendingUp } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import PeopleToMeet from "@/ui/ds/PeopleToMeet";
import { tagHref } from "@/lib/search";

type Tag = { id: string; name: string; slug?: string; num_posts?: number };

// Right side of Community on wide screens: trending tags and people you could follow.
export default function CommunitySideNav() {
  const supabase = createClient();
  const [tags, setTags] = useState<Tag[]>([]);

  useEffect(() => {
    fetchTagCounts(supabase, 8).then((t) => setTags(t as unknown as Tag[]));
  }, []);

  return (
    <aside className="ds-side-panel sticky top-0 h-[100dvh] overflow-y-auto text-white">
      <section className="flex flex-col gap-3 border-b border-blackLighter p-6">
        <h2 className="ds-h3 flex items-center gap-2">
          <TrendingUp size={18} strokeWidth={1.75} className="text-[#8FB4FF]" /> Trending tags
        </h2>
        <ul className="-mx-3 flex flex-col">
          {tags.map((t, i) => (
            <li key={t.id}>
              <Link href={tagHref(t.name)} className="ds-row py-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-blackLight text-white/60">
                  <Hash size={16} strokeWidth={1.75} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-white">{t.name}</span>
                  {t.num_posts !== undefined && <span className="block text-xs text-white/50">{t.num_posts} {t.num_posts === 1 ? "post" : "posts"}</span>}
                </span>
                <span className="text-xs font-medium text-white/30">{i + 1}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <PeopleToMeet className="p-6" />
    </aside>
  );
}
