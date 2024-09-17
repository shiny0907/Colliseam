"use client";
import { useEffect, useRef, useState, useContext } from "react";
import type { TagsContextValue, AvailableTag } from "./types";
import { TagsContext } from "./Contexts";
import { createClient } from "@/utils/supabase/client";

import styles from "@/app/ui/styles.module.css";

export default function TagsMenu({ toggleMenu }: { toggleMenu: Function }) {
  const { postTags, setPostTags } = useContext<TagsContextValue>(TagsContext);
  const [availableTags, setAvailableTags] = useState<AvailableTag[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const tagsMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function fetchTags() {
      const supabase = createClient();
      // make sm with error
      const { data, error } = await supabase
        .from("tags")
        .select("name, num_posts")
        .ilike("name", `%${searchQuery}%`)
        .not("name", "in", `(${postTags.toString()})`)
        .limit(10);
      await setAvailableTags(data ?? []);
    }
    fetchTags();
  }, [searchQuery]);

  //FIXEME: breaks +tagButton (sets false, then button sets back true)
  // useEffect(() => {
  //   function clikedOutside(event:MouseEvent) {
  //     if (tagsMenuRef.current && !tagsMenuRef.current.contains(event.target)) {
  //       toggleMenu(false);
  //     }
  //   }
  //   document.addEventListener("mousedown", clikedOutside);
  //   return () => {
  //     document.removeEventListener("mousedown", clikedOutside);
  //   };
  // }, [tagsMenuRef]);

  return (
    <div
      ref={tagsMenuRef}
      className={`${styles.scroll} fixed z-10 mt-16 flex max-h-52 w-[39.5rem] flex-col overflow-y-hidden rounded-3xl border border-white/10 bg-[#111111] p-3 text-white hover:overflow-y-auto`}
    >
      <input
        type="text"
        value={searchQuery}
        placeholder="Search tag"
        className="mb-2 rounded-3xl bg-[#222222] px-4 py-2 text-sm focus:border focus:border-white/50 focus:outline-none"
        onChange={(e) => setSearchQuery(e.target.value)}
      />
      {availableTags.map((tag, tagIndex) => {
        return (
          <button
            key={tagIndex}
            type="button"
            className="w-full rounded-2xl p-1 text-left hover:bg-[#222222]"
            onClick={() => {
              if (!postTags.includes(tag.name) && postTags.length < 5) {
                setPostTags([...postTags, tag.name]);
                toggleMenu(false);
              }
            }}
          >
            <h1 className="ml-3 text-sm text-white">{tag.name}</h1>
            <p className="ml-3 text-xs text-white/50">{tag.num_posts + (tag.num_posts > 1 ? " posts" : " post")}</p>
          </button>
        );
      })}
    </div>
  );
}
