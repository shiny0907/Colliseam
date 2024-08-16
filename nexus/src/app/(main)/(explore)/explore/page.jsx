"use client";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";
import SearchBar from "../components/searchBar";
import PersonalizedFeed from "../components/personalizedFeed";
import { Tabs, Tab } from "@nextui-org/react";
import { useSearchParams, usePathname, useRouter } from "next/navigation";

export default function ProjectExplore() {
  const [tags, setTags] = useState([]);
  const supabase = createClient();
  const searchParams = useSearchParams();
  const { replace } = useRouter();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedTags, setSelectedTags] = useState(searchParams.get("t") ? searchParams.get("t").split("_") : []);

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

  function handleTagSelectionChange(selectedTags) {
    console.log("tag selection change", selectedTags);
    if (selectedTags.length > 5) selectedTags = selectedTags.slice(0, 5);

    const params = new URLSearchParams(searchParams);
    if (selectedTags.length) {
      params.set("t", selectedTags.join("+"));
    } else {
      params.delete("t");
    }

    replace(`${pathname}?${params.toString()}`);

    setSelectedTags(selectedTags);
  }

  return (
    <div className="flex flex-grow justify-center overflow-x-hidden text-white">
      <section className="flex w-[750px] flex-shrink-0 flex-col border-x border-blackLight">
        <div className="border-b border-blackLight p-5">
          <SearchBar onSearch={handleSearch} onTagSelectionChange={handleTagSelectionChange} />
        </div>
        {searchQuery ? (
          <div className="border-b border-blackLight">
            <div className="flex w-full flex-col">
              <Tabs
                aria-label="Explore"
                variant="underlined"
                classNames={{
                  base: "border-b border-blackLight w-full",
                  tabList: "overflow-x-hidden py-0 px-5",
                  tab: "py-2 h-12",
                }}
                color="white"
              >
                <Tab key="tags" title="Tags">
                  <div className="flex flex-col">tags</div>
                </Tab>
                <Tab key="projects" title="Projects">
                  {" "}
                  <div className="flex flex-col">projects</div>
                </Tab>

                <Tab key="users" title="Users">
                  {" "}
                  <div className="flex flex-col">users</div>
                </Tab>
              </Tabs>
            </div>
          </div>
        ) : (
          <div className="border-b border-blackLight p-5">
            <h1 className="mb-4 text-2xl font-bold">Popular Tags</h1>
            <div className="grid grid-cols-4 grid-rows-3 gap-2">
              {tags.map((tag) => (
                <button
                  key={tag.name}
                  className="flex flex-col items-center rounded-lg border border-blackLight bg-blackLight px-4 py-12 font-semibold hover:border-white/50"
                >
                  <p className="w-28 overflow-hidden text-ellipsis whitespace-nowrap text-nowrap">{tag.name}</p>
                  <p className="text-xs font-medium text-white/75">{tag.num_posts} Posts</p>
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="pt-5">
          <h1 className="pb-5 pl-5 text-2xl font-bold">{searchQuery ? `Posts with "${searchQuery}"` : "You Might Like"}</h1>
          <PersonalizedFeed searchQuery={searchQuery} includesAllTags={selectedTags} />
        </div>
      </section>
      <section className="hidden max-w-[300px] flex-shrink flex-col border-r border-blackLight md:flex">
        projects projects projectsprojects projects projects projects projects projectsprojects
      </section>
    </div>
  );
}
