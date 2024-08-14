"use client";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";
import SearchBar from "../../components/searchBar";
import PersonalizedFeed from "../../components/personalizedFeed";
import { Tabs, Tab } from "@nextui-org/react";
import { useSearchParams, usePathname, useRouter } from "next/navigation";

export default function TagExplore({ params }) {
  const [tags, setTags] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const supabase = createClient();
  const searchParams = useSearchParams();
  const { replace } = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    fetchTags();
  }, []);

  async function fetchTags() {
    const { data, error } = await supabase.from("tags").select("*").limit(12).order("num_posts", { ascending: false });
    if (error) console.error(error);
    else setTags(data);
  }

  function handleSearch(value) {
    setSearchQuery(value);
    const params = new URLSearchParams(searchParams);
    if (value) params.set("search", value);
    else params.delete("search");

    replace(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-grow justify-center overflow-x-hidden text-white">
      <section className="flex w-[750px] flex-shrink-0 flex-col border-x border-blackLight">
        <div className="border-b border-blackLight p-5">
          <SearchBar onSearch={handleSearch} />
        </div>
        <div className="py-5">
          <h1 className="pb-5 pl-5 text-2xl font-bold">{"Posts with " + params.slug}</h1>
          <PersonalizedFeed searchQuery={searchQuery} />
        </div>
      </section>
      <section className="hidden max-w-[300px] flex-shrink flex-col border-r border-blackLight md:flex">
        projects projects projectsprojects projects projects{" "}
      </section>
    </div>
  );
}
