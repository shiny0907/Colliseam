"use client";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { useUser, useProfile } from "@/lib/store/zustand/user";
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
  installationId: string | null;
  isOpen: boolean;
  updateResults: React.Dispatch<React.SetStateAction<any[]>>;
  updateLoading: React.Dispatch<React.SetStateAction<boolean>>;
  onOpen: () => void;
  onOpenChange: () => void;
}) {
  const router = useRouter();
  const [linked, setLinked] = useState<boolean>(false);
  const [exists, setExists] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false); // Start with loading false
  const [disable, setDisable] = useState(false);
  const [tags, setTags] = useState("");
  const [language, setLanguage] = useState("");
  const [search, setSearch] = useState("");
  const [installationChecked, setInstallationChecked] = useState(false);

  const { user } = useUser();
  const { profile } = useProfile();
  // console.log("InstallationID from SearchGithubRepos Modal:", installationId);

  const disableButton = () => {
    setDisable(true);
  };

  async function searchRepos() {
    try {
      disableButton();
      updateLoading(true);

      const query = search + " " + (tags && ` tags:${tags}`) + (language && ` language:${language}`);
      const response = await fetch(`/api/github/search-repos?query=${query}&user_id=${user?.id}&installation_id=${installationId}`);
      const data = await response.json();

      updateResults(data);
      setDisable(false);
      updateLoading(false);
      onOpenChange();
    } catch (error) {
      console.error("Error searching Github repos:", error);
      setDisable(false);
      updateLoading(false);
    }
  }

  const checkInstallation = useCallback(async () => {
    // Exit early if we don't have a user or if installationId is provided
    if (!user?.id) {
      setLoading(false);
      setInstallationChecked(true);
      return;
    }

    try {
      setLoading(true);
      const supabase = createClient();

      // Use the user from state instead of fetching again if possible
      setLinked(user?.user_metadata?.preffered_username ? true : false);

      const { data, error } = await supabase.from("github_installations").select("*").eq("user_id", user.id).single();

      if (error && error.code !== "PGRST116") {
        // Not found error is acceptable
        console.error("Error checking installation:", error);
      }

      setExists(!!data);
    } catch (error) {
      console.error("Error checking installation:", error);
    } finally {
      setLoading(false);
      setInstallationChecked(true);
    }
  }, [user]);

  useEffect(() => {
    // Reset states when modal is closed
    if (!isOpen) {
      setInstallationChecked(false);
      return;
    }

    // If we have an installationId, we don't need to check
    if (installationId) {
      setExists(true);
      setLoading(false);
      setInstallationChecked(true);
      return;
    }

    // Only check installation if not already checked
    if (!installationChecked && isOpen) {
      checkInstallation();
    }
  }, [isOpen, installationId, checkInstallation, installationChecked]);

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
      <ModalContent>
        <div className={`no-scrollbar top-0 h-full w-full overflow-hidden`}>
          {loading && (
            <div className="flex h-[30rem] w-full flex-col items-center justify-center space-y-2 border border-blackLight bg-black">
              <BlueLoadingSpinner />
              <p className="text-white">Loading...</p>
            </div>
          )}
          {!loading && (exists || !!installationId) ? (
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
                  disabled={disable}
                >
                  {disable ? "Searching..." : "Search"}
                </button>
              </div>
            </div>
          ) : (
            !loading && (
              <>
                {!linked && !exists && <AuthorizeGithubApp step2={true} className="text-white" />}
                {linked && !exists && <AuthorizeGithubApp className="text-white" />}
              </>
            )
          )}
        </div>
      </ModalContent>
    </Modal>
  );
}
