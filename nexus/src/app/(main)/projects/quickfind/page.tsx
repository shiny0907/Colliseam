"use client";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import Image from "next/image";
import Link from "next/link";
import { BlueLoadingSpinner } from "@/app/ui/components/Loading";
import LinesEllipsis from "react-lines-ellipsis";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Button, useDisclosure } from "@heroui/react";
import SearchGithubRepos from "./components/SearchGithubRepos";

// icons
import Collaborators from "public/icons/quickfind-collaborators.svg";
import ClockBackwards from "public/icons/quickfind-clock_backward.svg";
import Star from "public/icons/quickfind-star.svg";
import Github from "public/icons/social-githubw.svg";
import { IoIosSearch, IoMdInformationCircleOutline } from "react-icons/io";

// Local storage key for search filter
const SEARCH_FILTER_KEY = "nexus_quickfind_search_filter";
const SEARCH_QUERY_KEY = "nexus_quickfind_search_query";

export default function QuickFind() {
  const supabase = createClient();
  // const [exists, setExists] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [projects, setProjects] = useState<any[]>([]);
  const [installationId, setInstallationID] = useState<string | null>(null);
  const [repositories, setRepositories] = useState<any[]>([]);
  const [allRepositories, setAllRepositories] = useState<any[]>([]);
  const [searchByFilter, setSearchByFilter] = useState<string>("Search by");
  const [query, setQuery] = useState<string>("");

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const handleOpenChange = () => {
    console.log("Modal state changing from:", isOpen);
    onOpenChange();
  };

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

  async function setInstallationId() {
    try {
      const { data: userData, error: userDataError } = await supabase.auth.getUser();
      if (userDataError) {
        console.error("Error fetching user data:", userDataError);
        throw userDataError;
      }
      const { data: installationData, error: installationError } = await supabase
        .from("github_installations")
        .select("*")
        .eq("user_id", userData?.user.id)
        .single();
      if (installationError) {
        console.error("Error fetching installation id:", installationError);
        throw installationError;
      }

      if (installationData) {
        setInstallationID(installationData.installation_id);
      }
    } catch (error) {
      console.error("Error fetching installation id:", error);
    }
  }
  async function getProjects() {
    try {
      console.log("Fetching projects...");
      const { data: projectData, error: projectError } = await supabase.from("projects").select("*");
      if (projectError) {
        console.error("Error fetching projects:", projectError);
        throw projectError;
      }

      setProjects(projectData);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  }

  // Load saved search filter and query from localStorage on component mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedFilter = localStorage.getItem(SEARCH_FILTER_KEY);
      const savedQuery = localStorage.getItem(SEARCH_QUERY_KEY);
      
      if (savedFilter) {
        setSearchByFilter(savedFilter);
      }
      
      if (savedQuery) {
        setQuery(savedQuery);
      }
    }
    
    getProjects();
    setInstallationId();
  }, []);

  useEffect(() => {
    if (searchByFilter === "Search by Github") {
      console.log("Opening Github search...");
      onOpen();
    } else if (searchByFilter === "Search by Colliseam") {
      getProjects();
      
      // If there's a saved query, perform the search
      if (query) {
        SearchProjects(query);
      }
    }
  }, [searchByFilter, onOpen]);

  async function SearchProjects(query: string) {
    try {
      if (query === "") {
        getProjects();
        return;
      }
      setLoading(true);
      const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .select("*")
        .or(`name.ilike.%${query}%,description.ilike.%${query}%,owner_username.ilike.%${query}%`);

      if (projectError) {
        console.error("Error fetching projects:", projectError);
        throw projectError;
      }

      setProjects(projectData);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  }

  async function SearchGitRepos(query: string) {
    try {
      if (query === "") {
        setRepositories(allRepositories);
        setLoading(false);
        return;
      }
      setLoading(true);

      // Filter from the original complete list
      const queryLower = query.toLowerCase();
      const filteredRepos = allRepositories.filter((repo) => {
        if (repo.name && repo.name.toLowerCase().includes(queryLower)) return true;
        if (repo.description && repo.description.toLowerCase().includes(queryLower)) return true;
        if (repo.owner && repo.owner.login && repo.owner.login.toLowerCase().includes(queryLower)) return true;
        return false;
      });

      // Update only the displayed repositories

      setRepositories(filteredRepos);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching repositories:", error);
    }
  }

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
      <div className="flex h-full w-5/6 flex-col p-4 text-white">
        <div className="mt-8 flex flex-col items-center justify-center">
          <div className="flex w-full flex-col items-center justify-center">
            <h1 className="text-3xl font-bold">QuickFind</h1>
            <p className="font-semibold text-white/50">Find publically available projects.</p>
          </div>
          <div className="my-[2.15rem] flex w-full items-center justify-between space-x-4">
            <Dropdown>
              <DropdownTrigger>
                <Button className="rounded-full bg-blackLight/50 text-white/50">{searchByFilter}</Button>
              </DropdownTrigger>
              <DropdownMenu
                aria-label="Filter by"
                className="rounded-2xl border-blackLighter bg-black"
                onAction={(key) => updateSearchFilter(key.toString())}
              >
                <DropdownItem key="Search by Colliseam" className="text-white hover:bg-blackLight/50">
                  Colliseam Projects
                </DropdownItem>
                <DropdownItem key="Search by Github" className="text-white hover:bg-blackLight/50">
                  Github Repositories
                </DropdownItem>
                <DropdownItem key="Search by Your Preferences" className="text-white hover:bg-blackLight/50">
                  Your Preferences
                </DropdownItem>
                <DropdownItem key="Search by Username" className="text-white hover:bg-blackLight/50">
                  Username
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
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
            </nav>
          </div>
        </div>
        {loading ? (
          <div className="flex h-full w-full flex-col items-center justify-center space-y-2">
            <BlueLoadingSpinner />
            <p className="text-white/50">Loading...</p>
          </div>
        ) : (
          <div className="flex space-x-4">
            <div className="flex w-full flex-col items-center justify-center space-y-2">
              <div className="flex w-full flex-col space-y-4">
                <div className="grid grid-flow-row grid-cols-3 gap-4">
                  {(searchByFilter === "Search by" || searchByFilter === "Search by Colliseam") &&
                    projects?.map((project: any) => (
                      <ProjectsCard
                        key={project.id}
                        name={project.name}
                        description={project.description || "No description"}
                        isPrivate={project.is_private}
                        onGithub={project.on_github}
                        // className="cursor-pointer"
                      />
                    ))}
                  {searchByFilter === "Search by Github" &&
                    repositories?.map((repo: any) => (
                      <RepositoryCard
                        key={repo.id}
                        name={repo.name}
                        description={repo.description || "No description"}
                        isPrivate={repo.private}
                        onGithub={true}
                        link={repo.html_url}
                        stars={repo.stargazers_count}
                        owner={repo.owner.login}
                        // className="cursor-pointer"
                      />
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      <SearchGithubRepos
        isOpen={isOpen}
        onOpen={onOpen}
        onOpenChange={handleOpenChange}
        updateResults={(repos) => {
          setRepositories(repos);
          setAllRepositories(repos); // Store the original set once
        }}
        updateLoading={setLoading}
        installationId={installationId}
      />
    </>
  );
}

function ProjectsCard({ name, description, isPrivate, onGithub }: { name: string; description: string; isPrivate: boolean; onGithub: boolean }) {
  const router = useRouter();
  return (
    <div
      className={`flex h-[14rem] w-full cursor-pointer flex-col items-center justify-between rounded-xl bg-blackLight/50 p-4 text-white transition-all hover:bg-blackLighter/50`}
    >
      <div className="">
        <div className="flex flex-col space-y-4 text-left">
          <div className="flex w-full justify-between">
            {/* <h1 className="text-xl font-bold">{name}</h1> */}
            <div className="flex items-center space-x-1">
              <LinesEllipsis className="text-xl font-bold text-white" text={name} maxLine="1" ellipsis="..." trimRight basedOn="letters" />
              <p className="mb-[0.1rem] mt-auto text-sm font-bold text-white/25">{isPrivate ? "Private" : "Public"}</p>
            </div>
            {onGithub && <Image src={Github} alt={"Github"} width={20} height={20} />}
          </div>
          <LinesEllipsis className="font-semibold text-white/50" text={description} maxLine="3" ellipsis="..." trimRight basedOn="words" />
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
          </div>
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
  onGithub,
  link,
  stars,
  owner,
}: {
  name: string;
  description: string;
  isPrivate: boolean;
  onGithub: boolean;
  link: string;
  stars: string;
  owner: string;
}) {
  const router = useRouter();
  return (
    <div
      className={`flex h-[14rem] w-full cursor-pointer flex-col items-center justify-between rounded-xl bg-blackLight/50 p-4 text-white transition-all hover:bg-blackLighter/50`}
    >
      <div className="">
        <div className="flex flex-col space-y-4 text-left">
          <div className="flex w-full justify-between">
            {/* <h1 className="text-xl font-bold">{name}</h1> */}
            <div className="flex items-center space-x-1">
              <LinesEllipsis className="text-xl font-bold text-white" text={name} maxLine="1" ellipsis="..." trimRight basedOn="letters" />
              <p className="mb-[0.1rem] mt-auto text-sm font-bold text-white/25">{isPrivate ? "Private" : "Public"}</p>
            </div>
            <div className="flex items-center space-x-1">
              {onGithub && <Image src={Github} alt={"Github"} width={20} height={20} />}
              <button
                onClick={() => router.push(`/projects/quickfind/repositories/insights/${name}?username=${owner}`)}
                className="rounded-full p-1 text-2xl text-white hover:bg-blackLighter/50"
              >
                <IoMdInformationCircleOutline />
              </button>
            </div>
          </div>
          <LinesEllipsis className="font-semibold text-white/50" text={description} maxLine="3" ellipsis="..." trimRight basedOn="words" />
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
