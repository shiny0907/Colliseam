"use client";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";
import SearchBar from "./components/searchBar";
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

  function handleSearch(value) {
    console.log(value);
  }

  return (
    <div className="flex flex-grow justify-center overflow-x-hidden text-white">
      <section className="flex w-[750px] flex-shrink-0 flex-col border-x border-blackLight">
        <div className="border-b border-blackLight p-6">
          <SearchBar onSearch={handleSearch} />
        </div>
        <div className="border-b border-blackLight p-6">
          <h1 className="mb-4 text-2xl font-bold">Popular Tags</h1>
          <div className="grid grid-cols-4 grid-rows-3 gap-2">
            {tags.map((tag) => (
              <button
                key={tag.name}
                className="flex flex-col items-center rounded-lg border-[1px] border-blackLight bg-blackLight px-8 py-12 font-semibold hover:border-[#ffffff50]"
              >
                <p>{tag.name}</p>
                <p className="text-xs text-gray2">{tag.list_posts.length} posts</p>
              </button>
            ))}
          </div>
        </div>
        <div className="py-5">
          <h1 className="mb-4 text-2xl pl-5 font-bold">You Might Like</h1>
          <Feed />
        </div>
      </section>
      <section className="hidden max-w-[300px] flex-shrink flex-col border-r border-blackLight md:flex">
        projects projects projectsprojects projects projects{" "}
      </section>
    </div>
  );
}
