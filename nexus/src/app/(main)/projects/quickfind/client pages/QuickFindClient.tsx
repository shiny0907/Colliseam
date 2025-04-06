// @ts-nocheck
"use client";
import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { BlueLoadingSpinner } from "@/app/ui/components/Loading";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Button, Select, SelectItem } from "@heroui/react";
import AuthorizeGithubApp from "../components/AuthorizeGithubApp";
import { useUser, useProfile } from "@/lib/store/zustand/user";
import { toast } from "sonner";

// icons
import Collaborators from "public/icons/quickfind-collaborators.svg";
import ClockBackwards from "public/icons/quickfind-clock_backward.svg";
import Star from "public/icons/quickfind-star.svg";
import Github from "public/icons/social-githubw.svg";
import { IoIosSearch, IoMdInformationCircleOutline } from "react-icons/io";

// Local storage key for search filter
const SEARCH_FILTER_KEY = "nexus_quickfind_search_filter";
const SEARCH_QUERY_KEY = "nexus_quickfind_search_query";
const SEARCH_LANGUAGE_KEY = "nexus_quickfind_search_language";
const SEARCH_TAGS_KEY = "nexus_quickfind_search_tags";

function QuickFindClientSuspense({ projects, repositories, allRepositories }: { projects: any[]; repositories: any[]; allRepositories: any[] }) {
  const [loading, setLoading] = useState<boolean>(true);
  const [installationId, setInstallationID] = useState<string | null>(null);
  const [searchByFilter, setSearchByFilter] = useState<string>("Search by");
  const [query, setQuery] = useState<string>("");
  const [language, setLanguage] = useState<string>("");
  const [tags, setTags] = useState<string>("");
  const [linked, setLinked] = useState<boolean>(false);
  const [exists, setExists] = useState<boolean>(false);
  const [installationChecked, setInstallationChecked] = useState(false);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [searchDisabled, setSearchDisabled] = useState(false);
  const [recommendedRepos, setRecommendedRepos] = useState<any[]>([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  const { user } = useUser();
  const { profile } = useProfile();

  const router = useRouter();

  // Save search filter to localStorage whenever it changes
  const updateSearchFilter = (filter: string) => {
    setSearchByFilter(filter);
    // Save to localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem(SEARCH_FILTER_KEY, filter);
    }
  };

  // Save search query to localStorage whenever it changes
  const updateSearchQuery = (newQuery: string) => {
    setQuery(newQuery);
    // Save to localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem(SEARCH_QUERY_KEY, newQuery);
    }

    if (searchByFilter === "Search by" || searchByFilter === "Search by Colliseam") {
      SearchProjects(newQuery);
    } else if (searchByFilter === "Search by Github") {
      SearchGitRepos(newQuery);
    }
  };

  // Save language to localStorage
  const updateLanguage = (newLanguage: string) => {
    setLanguage(newLanguage);
    if (typeof window !== "undefined") {
      localStorage.setItem(SEARCH_LANGUAGE_KEY, newLanguage);
    }
  };

  // Save tags to localStorage
  const updateTags = (newTags: string) => {
    setTags(newTags);
    if (typeof window !== "undefined") {
      localStorage.setItem(SEARCH_TAGS_KEY, newTags);
    }
  };

  // Load saved search filter and query from localStorage on component mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedFilter = localStorage.getItem(SEARCH_FILTER_KEY);
      const savedQuery = localStorage.getItem(SEARCH_QUERY_KEY);
      const savedLanguage = localStorage.getItem(SEARCH_LANGUAGE_KEY);
      const savedTags = localStorage.getItem(SEARCH_TAGS_KEY);

      if (savedFilter) {
        setSearchByFilter(savedFilter);
      }

      if (savedQuery) {
        setQuery(savedQuery);
      }

      if (savedLanguage) {
        setLanguage(savedLanguage);
      }

      if (savedTags) {
        setTags(savedTags);
      }
    }

    getProjects();
    setInstallationId();
  }, []);

  useEffect(() => {
    if (searchByFilter === "Search by Github") {
      checkInstallation();

      // If user has GitHub installed, fetch recommended repositories
      if (exists || installationId) {
        fetchUserRecommendedRepositories();
      }
    } else if (searchByFilter === "Search by Colliseam") {
      getProjects();

      // If there's a saved query, perform the search
      if (query) {
        SearchProjects(query);
      }
    }
  }, [searchByFilter, exists, installationId]);

  useEffect(() => {
    // console.log("Repositories changed:", repositories);
    console.log("Repositories state updated. Searching...");
    if (repositories.length > 0 && !query) {
      console.log("Storing initial repositories...");
      setAllRepositories(repositories);
    } else if (repositories.length > 0 && query) {
      // If we have a query and repositories, perform the search
      SearchGitRepos(query);
    }
  }, [repositories]);

  return (
    <>
      <div className="flex h-full flex-col p-4 px-12 text-white">
        <div className="mt-8 flex flex-col items-center justify-center">
          <div className="mb-8 flex w-full flex-col items-center justify-center">
            <h1 className="text-3xl font-bold">Find Projects</h1>
            <p className="mt-2 font-semibold text-white/50">Finding projects made easy with QuickFind</p>
          </div>
          <div className="my-[2.15rem] flex w-full flex-col space-y-4">
            <div className="flex items-center justify-between space-x-4">
              <Select
                placeholder="Filter"
                selectedKeys={[searchByFilter]}
                className="w-auto py-3"
                onChange={(e) => updateSearchFilter(e.target.value)}
                renderValue={(items) => {
                  return items.length > 0 ? (
                    <div className="flex items-center gap-2">
                      <div>{searchByFilter}</div>
                    </div>
                  ) : null;
                }}
                classNames={{
                  base: "w-auto py-2.5",
                  trigger: "bg-blackLight rounded-full py-2.5 min-h-0 h-auto data-[hover=true]:bg-blackLight/80",
                  value: "text-white text-sm font-medium text-center",
                  listbox: "bg-blackLight rounded-xl text-white",
                  popoverContent: "bg-blackLight rounded-xl text-white",
                }}
              >
                <SelectItem key="Search by Colliseam" aria-label="Search by Colliseam" className="text-white hover:bg-blackLight/50">
                  Colliseam Projects
                </SelectItem>
                <SelectItem key="Search by Github" aria-label="Search by Github" className="text-white hover:bg-blackLight/50">
                  Github Repositories
                </SelectItem>
                <SelectItem key="Search by Your Preferences" aria-label="Search by Your Preferences" className="text-white hover:bg-blackLight/50">
                  Your Preferences
                </SelectItem>
                <SelectItem key="Search by Username" aria-label="Search by Username" className="text-white hover:bg-blackLight/50">
                  Username
                </SelectItem>
              </Select>
              <nav className="flex w-full items-center justify-between gap-5">
                <div className="flex flex-1 items-center gap-1.5 rounded-full bg-blackLight">
                  <label className="cursor-pointer" htmlFor="searchInput">
                    <IoIosSearch className="ml-3 text-2xl text-white opacity-75" />
                  </label>
                  <input
                    id="searchInput"
                    placeholder="Search"
                    value={query}
                    onChange={(e) => {
                      updateSearchQuery(e.target.value);
                    }}
                    type="text"
                    className="flex-1 border-none bg-transparent py-2 text-white outline-none"
                  />
                </div>
                {searchByFilter === "Search by Github" && (
                  <button
                    onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
                    className="rounded-full bg-blackLight px-4 py-2.5 font-semibold text-white/50 hover:bg-blackLight"
                  >
                    {showAdvancedSearch ? "Hide Filters" : "Show Filters"}
                  </button>
                )}
              </nav>
            </div>

            {/* Advanced search options for GitHub */}
            {searchByFilter === "Search by Github" && showAdvancedSearch && (
              <div className="flex w-full space-x-4 rounded-xl border border-blackLight bg-blackLight/30 p-4">
                <div className="flex-1">
                  <p className="mb-2 font-bold">Programming Language</p>
                  <input
                    type="text"
                    className="w-full rounded-full bg-blackLight px-3 py-2 text-white outline-none transition-all duration-100 ease-in-out focus:border-blackLighter"
                    placeholder="e.g., javascript, python"
                    value={language}
                    maxLength={15}
                    onChange={(e) => updateLanguage(e.target.value)}
                  />
                </div>
                <div className="flex-1">
                  <p className="mb-2 font-bold">Tags (separate by comma)</p>
                  <input
                    type="text"
                    className="w-full rounded-full bg-blackLight px-3 py-2 text-white outline-none transition-all duration-100 ease-in-out focus:border-primary"
                    placeholder="e.g., web, api, machine-learning"
                    value={tags}
                    maxLength={50}
                    onChange={(e) => updateTags(e.target.value)}
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={searchGithubRepositories}
                    className={`${searchDisabled ? "cursor-not-allowed bg-blackLighter" : "bg-primary"} h-max rounded-full px-5 py-2 font-semibold text-white transition-all duration-100 ease-in-out`}
                    disabled={searchDisabled}
                  >
                    {searchDisabled ? "Searching..." : "Search"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {loading || loadingRecommendations ? (
          <div className="flex h-full w-full flex-col items-center justify-center space-y-2">
            <BlueLoadingSpinner />
            <p className="text-white/50">Loading...</p>
          </div>
        ) : searchByFilter === "Search by Github" && (!exists || !installationId) ? (
          <div className="flex w-full flex-col items-center justify-center space-y-8 rounded-3xl border border-blackLight bg-black p-8 text-white">
            <h2 className="text-2xl font-bold">GitHub Integration Required</h2>
            <p className="text-center text-white/70">
              To search GitHub repositories, you need to connect your GitHub account and authorize the Nexus GitHub App.
            </p>
            {!linked ? <AuthorizeGithubApp step2={true} className="w-auto px-6" /> : <AuthorizeGithubApp className="w-auto px-6" />}
          </div>
        ) : (
          <div className="flex w-full flex-col justify-center space-x-4 space-y-2">
            <div className="flex w-full flex-col items-center justify-center space-y-2">
              {searchByFilter === "Search by Github" && recommendedRepos.length > 0 && !query && (
                <div className="mb-6 w-full">
                  <h2 className="mb-4 text-xl font-bold">Recommended Repositories Based on Your Profile</h2>
                  <p className="mb-6 text-white/70">
                    These repositories are recommended based on your skills and preferences. Use the search bar above to find more repositories.{" "}
                    <br />
                    <span className="text-primary">
                      Click <span className="font-semibold">"Show Filters"</span> to start a new search.
                    </span>
                  </p>
                </div>
              )}

              <div className="flex w-full flex-col justify-center space-y-4">
                <div className="grid grid-flow-row grid-cols-3 gap-4">
                  {(searchByFilter === "Search by" || searchByFilter === "Search by Colliseam") &&
                    projects?.map((project: any) => (
                      <ProjectsCard
                        key={project.id}
                        name={project.name}
                        description={project.description || "No description"}
                        isPrivate={project.is_private}
                        onGithub={project.on_github}
                      />
                    ))}
                  {searchByFilter === "Search by Github" &&
                    repositories?.map((repo: any) => (
                      <RepositoryCard
                        key={repo.id}
                        name={repo.name}
                        description={repo.description || "No description"}
                        isPrivate={repo.private}
                        link={repo.html_url}
                        stars={repo.stargazers_count}
                        owner={repo.owner.login}
                      />
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function ProjectsCard({ name, description, isPrivate, onGithub }: { name: string; description: string; isPrivate: boolean; onGithub: boolean }) {
  const router = useRouter();
  return (
    <div
    className={`flex h-[14rem] w-full cursor-pointer flex-col items-center justify-between rounded-xl bg-[#151515] p-5 text-white transition-all border border-blackLighter hover:bg-blackLight`}
    >
      <div className="">
        <div className="flex flex-col space-y-4 text-left">
          <div className="flex w-full justify-between">
            {/* <h1 className="text-xl font-bold">{name}</h1> */}
            <div className="flex items-center space-x-1">
              <div className="max-w-[200px] truncate text-xl font-bold text-white">{name}</div>
              <p className="mb-[0.1rem] mt-auto text-sm font-bold text-white/25">{isPrivate ? "Private" : "Public"}</p>
            </div>
            {onGithub && <Image src={Github} alt={"Github"} width={20} height={20} />}
          </div>
          <div className="line-clamp-3 font-semibold text-white/50">{description}</div>
        </div>
      </div>
      <div className="flex space-x-2">{/* tags */}</div>
      <div className="flex w-full justify-between">
        <div className="flex space-x-2">
          <div className="flex items-center space-x-1">
            <Image
              src={Collaborators}
              alt={"Number of collaborators"}
              width={20}
              height={20}
              // className="rounded-full transition-all duration-100 ease-in-out hover:bg-blackLight"
            />
          </div>
          {/* <div className="flex items-center space-x-1">
            <Image
              src={Star}
              alt={"Number of stars on project"}
              width={20}
              height={20}
              // className="rounded-full transition-all duration-100 ease-in-out hover:bg-blackLight"
            />
          </div> */}
        </div>
        <button
          onClick={() => router.push(`/project/${name}`)}
          className="rounded-full bg-primary px-4 py-1 text-center text-base font-medium text-white hover:bg-primaryHover"
        >
          Join
        </button>
      </div>
    </div>
  );
}

function RepositoryCard({
  name,
  description,
  isPrivate,
  link,
  stars,
  owner,
}: {
  name: string;
  description: string;
  isPrivate: boolean;
  link: string;
  stars: string;
  owner: string;
}) {
  const router = useRouter();
  return (
    <div
    className={`flex h-[14rem] w-full cursor-pointer flex-col items-center justify-between rounded-xl bg-[#151515] p-5 text-white transition-all border border-blackLighter hover:bg-blackLight`}
    >
      <div className="flex w-full justify-between">
        <div className="flex flex-col space-y-4 text-left">
          <div className="flex w-full justify-between">
            {/* <h1 className="text-xl font-bold">{name}</h1> */}
            <div className="flex items-center space-x-1">
              <div className="max-w-[200px] truncate text-xl font-bold text-white">{name}</div>
            </div>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => router.push(`/projects/quickfind/repositories/insights/${name}?username=${owner}`)}
                className="rounded-full p-1 text-2xl text-white hover:bg-blackLighter/50"
              >
                <IoMdInformationCircleOutline />
              </button>
            </div>
          </div>
          <div className="line-clamp-3 font-semibold text-white/50">{description}</div>
        </div>
      </div>
      <div className="flex space-x-2">{/* tags */}</div>
      <div className="flex w-full justify-between">
        <div className="flex space-x-2">
          <div className="flex items-center space-x-1">
            <Image
              src={ClockBackwards}
              alt={"Time spent on project"}
              width={20}
              height={20}
              // className="rounded-full transition-all duration-100 ease-in-out hover:bg-blackLight"
            />
          </div>
          <div className="flex items-center space-x-1">
            <Image
              src={Collaborators}
              alt={"Number of collaborators"}
              width={20}
              height={20}
              // className="rounded-full transition-all duration-100 ease-in-out hover:bg-blackLight"
            />
          </div>
          <div className="flex items-center space-x-1">
            <Image
              src={Star}
              alt={"Number of stars on project"}
              width={20}
              height={20}
              // className="rounded-full transition-all duration-100 ease-in-out hover:bg-blackLight"
            />
            <p className="mt-auto">{stars}</p>
          </div>
        </div>
        <Link
          href={`${link}`}
          target="_blank"
          className="rounded-full bg-primary px-4 py-1 text-center text-base font-medium text-white hover:bg-primaryHover"
        >
          Checkout
        </Link>
      </div>
    </div>
  );
}

export default function QuickFindClient({
  projects,
  repositories,
  allRepositories,
}: {
  projects: any[];
  repositories: any[];
  allRepositories: any[];
}) {
  return (
    <Suspense fallback={<BlueLoadingSpinner />}>
      <QuickFindClientSuspense projects={projects} repositories={repositories} allRepositories={allRepositories} />
    </Suspense>
  );
}
