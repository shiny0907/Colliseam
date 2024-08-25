"use client";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";
import SearchBar from "../components/searchBar";
import PersonalizedFeed from "../components/personalizedFeed";
import { Tabs, Tab } from "@nextui-org/react";
import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { UserFollowButton, TagFollowButton } from "@/app/(main)/ui/components/followButtons";
import Link from "next/link";

export default function ProjectExplore() {
  const supabase = createClient();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();
  const [tags, setTags] = useState([]);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedTags, setSelectedTags] = useState(searchParams.get("t") ? searchParams.get("t").split("_") : []);
  const [searchResults, setSearchResults] = useState([]);
  const [newTag, setNewTag] = useState(null);

  useEffect(() => {
    fetchTags();

    if (searchQuery) fetchSearchResults(searchQuery);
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

    if (value) fetchSearchResults(value);
  }

  async function fetchSearchResults(value) {
    const { data, error } = await supabase.rpc("search_data_strict", { filter_text: value, result_limit: 5 });
    if (error) console.error(error);
    else setSearchResults(data);
    console.log(data);
  }

  function handleTagSelectionChange(selectedTags) {
    console.log("tag selection change", selectedTags);
    if (selectedTags.length > 5) selectedTags = selectedTags.slice(0, 5);

    const params = new URLSearchParams(searchParams);
    if (selectedTags.length) {
      params.set("t", selectedTags.join("_"));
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
          <SearchBar
            initialSelection={selectedTags}
            initialValue={searchQuery}
            onSearch={handleSearch}
            onTagSelectionChange={handleTagSelectionChange}
            newTag={newTag}
            setNewTag={setNewTag}
          />
        </div>
        {searchResults && searchResults.length > 0 ? (
          <div className="border-b border-blackLight">
            <div className="flex w-full flex-col">
              <Tabs
                aria-label="Explore"
                variant="underlined"
                classNames={{
                  base: "border-b border-blackLight w-full text-white/50",
                  tabList: "overflow-x-hidden py-0 px-5",
                  tab: "py-2 h-12 font-semibold",
                  tabContent: "group-data-[selected=true]:text-white",
                  panel: "p-0",
                }}
                color="white"
              >
                <Tab key="tags" title="Tags">
                  <div className="flex flex-col">
                    {searchResults.filter((result) => result.table === "tags").length > 0 ? (
                      searchResults
                        .filter((result) => result.table === "tags")
                        .map(({ data }) => (
                          <div key={data.slug} className="flex w-full items-center hover:bg-blackLight">
                            <button className="flex-grow py-4 pl-8 text-start font-semibold" onClick={() => setNewTag(data.name)}>
                              <p>{data.name}</p>
                              <p className="text-xs text-white/50">{data.num_posts} posts</p>
                            </button>
                            <TagFollowButton
                              targetTag={data.slug}
                              initialIsFollowing={data.is_followed}
                              classNames={{
                                base: "mr-8",
                              }}
                            />
                          </div>
                        ))
                    ) : (
                      <div className="flex h-32 w-full items-center justify-center">
                        <p className="text-2xl font-bold">No Tags Found</p>
                      </div>
                    )}
                  </div>
                </Tab>
                <Tab key="projects" title="Projects">
                  <div className="flex flex-col">
                    {searchResults.filter((result) => result.table === "projects").length > 0 ? (
                      searchResults
                        .filter((result) => result.table === "projects")
                        .map(({ data }) => (
                          <div key={data.id} className="flex w-full items-center hover:bg-blackLight">
                            <Link
                              href={`/projects/${data.name.toLowerCase().replace(/ /g, "-")}`}
                              className="flex-grow py-4 pl-8 text-start font-semibold"
                            >
                              <p>{data.name}</p>
                              <p className="text-xs text-white/50">{data.full_name}</p>
                            </Link>
                          </div>
                        ))
                    ) : (
                      <div className="flex h-32 w-full items-center justify-center">
                        <p className="text-2xl font-bold">No Projects Found</p>
                      </div>
                    )}
                  </div>
                </Tab>

                <Tab key="users" title="Users">
                  <div className="flex flex-col">
                    {searchResults.filter((result) => result.table === "profiles").length > 0 ? (
                      searchResults
                        .filter((result) => result.table === "profiles")
                        .map(({ data }) => (
                          <div key={data.username} className="flex w-full items-center hover:bg-blackLight">
                            <Link href={`/profile/${data.username}`} className="flex-grow py-4 pl-8 text-start font-semibold">
                              <p>{data.full_name}</p>
                              <p className="text-xs text-white/50">{data.num_followers} followers</p>
                            </Link>
                            <UserFollowButton
                              targetUsername={data.username}
                              initialIsFollowing={data.is_following_self}
                              initialIsFollowed={data.is_followed_by_self}
                              classNames={{
                                base: "mr-8",
                              }}
                            />
                          </div>
                        ))
                    ) : (
                      <div className="flex h-32 w-full items-center justify-center">
                        <p className="text-2xl font-bold">No Users Found</p>
                      </div>
                    )}
                  </div>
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
