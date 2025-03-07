"use client";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useUser, useProfile } from "@/lib/store/user";
import { Modal, ModalContent } from "@heroui/react";
import AuthorizeGithubApp from "./AuthorizeGithubApp";
import { BlueLoadingSpinner } from "@/app/ui/components/Loading";

export default function SearchGithubRepos({
  isOpen,
  onOpen,
  onOpenChange,
  updateResults,
  updateLoading,
  installationId,
}: {
  installationId: string;
  isOpen: boolean;
  updateResults: React.Dispatch<React.SetStateAction<any[]>>; // More specific type
  updateLoading: React.Dispatch<React.SetStateAction<boolean>>; // More specific type
  onOpen: () => void;
  onOpenChange: () => void;
}) {
  const router = useRouter();
  const [linked, setLinked] = useState<boolean>(false);
  const [exists, setExists] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [disable, setDisable] = useState(false);
  const [tags, setTags] = useState("");
  const [language, setLanguage] = useState("");
  const [search, setSearch] = useState("");

  const { user } = useUser();
  const { profile } = useProfile();

  const disableButton = () => {
    setDisable(true);
  };

  async function searchRepos() {
    try {
      disableButton();
      console.log("Type of updateLoading:", typeof updateLoading);
      if (typeof updateLoading === "function") {
        updateLoading(true);
      } else {
        console.error("updateLoading is not a function:", updateLoading);
        // Fallback to local loading state if the parent function isn't available
        setLoading(true);
      }
      const query = search + " " + (tags && ` tags:${tags}`) + (language && ` language:${language}`);
      const response = await fetch(`/api/github/search-repos?query=${query}&user_id=${user?.id}&installation_id=${installationId}`);
      // console.log("Response:", response);
      const data = await response.json();

      console.log("Type of updateResults:", typeof updateResults);
      // Check again before calling updateResults
      if (typeof updateResults === "function") {
        updateResults(data);
      } else {
        console.error("updateResults is not a function:", updateResults);
      }
      setDisable(false);
      // Check again for updateLoading
      if (typeof updateLoading === "function") {
        updateLoading(false);
      } else {
        setLoading(false);
      }
      onOpenChange();

      console.log("Type of updateLoading:", typeof updateLoading);
    } catch (error) {
      console.error("Error searching Github repos:", error);
    }
  }

  async function checkInstallation() {
    try {
      const supabase = createClient();
      const { data: userData, error: userDataError } = await supabase.auth.getUser();
      if (userDataError) {
        console.error("Error fetching user data:", userDataError);
        throw userDataError;
      }
      setLinked(userData?.user?.user_metadata?.preffered_username ? true : false);

      const { data, error } = await supabase.from("github_installations").select("*").eq("user_id", userData?.user!.id!).single();
      if (error) {
        console.error("Error checking installation:", error);
        throw error;
      }
      const exists = data ? true : false;
      setExists(exists);
      setLoading(false);
    } catch (error) {
      console.error("Error checking installation:", error);
    }
  }

  useEffect(() => {
    if (!installationId) {
      checkInstallation();
    }
  }, []);

  useEffect(() => {
    console.log("Modal isOpen state:", isOpen);
  }, [isOpen]);

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
      <ModalContent>
        <div className={`no-scrollbar top-0 h-full w-full overflow-hidden`}>
          {loading && !exists && (
            <div className="flex h-full w-full flex-col items-center justify-center space-y-2 border border-blackLight bg-black">
              <BlueLoadingSpinner />
              <p>Loading...</p>
            </div>
          )}
          {exists && installationId && !loading ? (
            <div className="flex w-full grid-cols-2 flex-col overflow-hidden rounded-3xl border border-blackLight bg-black text-white">
              <div className="flex flex-col p-5">
                <div className="flex flex-col">
                  <div className="mb-8 flex flex-col space-y-2">
                    <h1 className="text-xl font-bold">QuickFind Search</h1>
                    <p className="text-white/50">These questions are to refine your search and optimize the results to your needs.</p>
                  </div>
                  <div className="flex flex-col space-y-4">
                    <div className="mb-4">
                      <p className="mb-2 font-bold">Search (150char max)</p>
                      <input
                        type="text"
                        className="w-full rounded-full bg-blackLight px-3 py-2 text-white outline-none transition-all duration-100 ease-in-out focus:border-blackLighter"
                        placeholder="Search for repositories"
                        value={search}
                        maxLength={150}
                        onChange={(e) => {
                          setSearch(e.target.value);
                        }}
                      />
                    </div>

                    <div className="mb-4">
                      <p className="mb-2 font-bold">Programming Language</p>
                      <input
                        type="text"
                        className="w-full rounded-full bg-blackLight px-3 py-2 text-white outline-none transition-all duration-100 ease-in-out focus:border-blackLighter"
                        placeholder="Search by programming language"
                        value={language}
                        maxLength={15}
                        onChange={(e) => {
                          setLanguage(e.target.value);
                        }}
                      />
                    </div>

                    <div className="mb-4">
                      <p className="mb-2 font-bold">Tags (seperate by comma)</p>
                      <textarea
                        className="w-full rounded-xl bg-blackLight px-3 py-2 text-white outline-none transition-all duration-100 ease-in-out focus:border-primary"
                        placeholder="Tags to search by"
                        value={tags}
                        maxLength={50}
                        onChange={(e) => {
                          setTags(e.target.value);
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex border-t border-t-blackLight p-5">
                <button
                  onClick={onOpenChange}
                  className={`mr-auto h-max w-max rounded-full bg-blackLighter px-3 py-2 font-semibold text-white transition-all duration-100 ease-in-out`}
                >
                  Cancel
                </button>
                <button
                  onClick={searchRepos}
                  className={`${disable ? "cursor-not-allowed bg-blackLighter" : "bg-primary"} ml-auto h-max w-max rounded-full px-3 py-2 font-semibold text-white transition-all duration-100 ease-in-out`}
                >
                  {disable ? "Searching..." : "Search"}
                </button>
              </div>
            </div>
          ) : (
            <>
              {!linked && !exists && <AuthorizeGithubApp step2={true} className="text-white" />}
              {linked && !exists && <AuthorizeGithubApp className="text-white" />}
            </>
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
