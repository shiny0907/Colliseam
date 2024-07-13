"use client";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";
import Feed from "../home/functionality/feed";

export default function ProjectExplore() {
  const [projects, setProjects] = useState([]);
  const [tags, setTags] = useState([]);
  const supabase = createClient();

  useEffect(() => {
    fetchTags();
  }, []);

  async function fetchTags() {
    const { data, error } = await supabase.from("tags").select("*").limit(12).order("list_posts", { ascending: false });
    if (error) console.error(error);
    else setTags(data);
  }

  return (
    <div className="flex flex-grow justify-center text-white">
      <section className="flex w-[750px] flex-col border-x border-blackLight">
        <div className="border-b border-blackLight p-6">
          <input className="w-full rounded-full bg-blackLighter px-4 py-2" type="text" placeholder="Search" />
        </div>
        <div className="border-b border-blackLight p-6">
          <h1 className="mb-4 text-2xl font-bold">Popular Tags</h1>
          <div className="grid grid-cols-4 grid-rows-3 gap-2">
            {tags.map((tag) => (
              <button
                key={tag.name}
                className="flex flex-col items-center rounded-lg border-2 border-blackLighter bg-blackLighter px-8 py-12 font-semibold hover:border-[#ffffff50]"
              >
                <p>{tag.name}</p>
                <p className="text-xs text-gray2">{tag.list_posts.length} posts</p>
              </button>
            ))}
          </div>
        </div>
        <div className="p-6">
          <h1 className="mb-4 text-2xl font-bold">You Might Like</h1>
          <Feed />
        </div>
      </section>
      <section className="flex w-[300px] flex-col border-x border-blackLight">projects</section>
    </div>
  );
}
