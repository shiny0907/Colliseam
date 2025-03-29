"use client";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import CharacterCounter from "@/app/ui/components/CharacterCounter";
import { toast } from "sonner";
import { useUser, useProfile } from "@/lib/store/zustand/user";
import { Modal, ModalContent } from "@heroui/react";

export default function AddRepoToColliseam({
  isOpen,
  onOpen,
  onOpenChange,
  repo,
  installationId,
}: {
  repo: any;
  installationId: string;
  isOpen: boolean;
  onOpen: () => void;
  onOpenChange: () => void;
}) {
  const router = useRouter();

  const [disable, setDisable] = useState(true);
  const [disable2, setDisable2] = useState(false);
  const [validated, setValidated] = useState(false);
  const [projectReady, setProjectReady] = useState(false);

  const [projectName, setProjectName] = useState(repo.name);
  const [projectDescription, setProjectDescription] = useState(repo.description);

  const { user } = useUser();
  const { profile } = useProfile();

  const disableButton = () => {
    setDisable(true);
  };
  const disableButton2 = () => {
    setDisable2(true);
  };

  async function validateProject() {
    try {
      disableButton2();
      const validate = await CheckRepositoryRequirements({
        repo_id: repo.id,
        owner: repo.owner.login,
        repo_name: repo.name,
        user_id: user?.id,
        installationId,
      });
      console.log(validate);
      if (validate.private) {
        toast.error("Repository must be public");
        setValidated(false);
        setDisable2(false);
        return false;
      } else if (validate.hasIdentifier === false) {
        toast.error("Repository must have a #Colliseam tag in the README.md file");
        setValidated(false);
        setDisable2(false);
        return false;
      } else {
        toast.success("Repository is valid");
        setValidated(true);
        setDisable(false);
        return true;
      }
    } catch (error) {
      console.error(`Error validating project: ${error}`);
    }
  }

  const createProject = async () => {
    const hasConsecutiveCharacters = (text: any) => /(.)\1{5,}/.test(text); // checks for consecutive characters.

    if (!user) {
      toast.error("You must be logged in to create a project");
      return;
    }
    const repoValid = await validateProject();
    console.log("Repo valid:", repoValid);
    if (!repoValid) return;

    if (projectName.length < 5) {
      toast.error("Project name must be at least 5 characters long");
      disableButton();
      return;
    } else if (hasConsecutiveCharacters(projectName)) {
      toast.error("Project name cannot have consecutive characters");

      return;
    }

    setDisable(true);
    setProjectReady(true);

    const supabase = createClient();

    // @ts-expect-error
    const { data, error } = await supabase.from("projects").insert({
      name: projectName,
      description: projectDescription,
      owner: user.id,
      budget: 0,
      tags: [],
      avatar_url: profile?.avatar_url, // add option for avatar url
      looking_for: [], // add option for looking for
      on_github: true,
      repo_id: repo.id,
      owner_username: profile?.username,
      thumbnail_url: "",
    });

    if (error) {
      toast.error(`Error creating project: ${error.message}`);
      return;
    }
    // router.push("/projects");
  };

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
      <ModalContent>
        <div className={`no-scrollbar top-0 h-full w-full overflow-hidden`}>
          <div className="flex w-full grid-cols-2 flex-col overflow-hidden rounded-3xl border border-blackLight bg-black text-white">
            <div className="flex flex-col p-5">
              <div className="flex flex-col">
                <div className="mb-8 flex flex-col space-y-2">
                  <h1 className="text-xl font-bold">We're almost there!</h1>
                  <p className="text-white/50">
                    The following questions are completely optional. Note: You <span className="font-bold text-red-500">cannot update</span> your
                    project name after creation.
                  </p>
                </div>
                <div className="flex flex-col space-y-4">
                  <div className="mb-4">
                    <p className="mb-2 font-bold">Project Name</p>
                    <input
                      type="text"
                      className="w-full rounded-full bg-blackLight px-3 py-2 text-white outline-none transition-all duration-100 ease-in-out focus:border-blackLighter"
                      placeholder="Project Name"
                      value={projectName}
                      maxLength={15}
                      onChange={(e) => {
                        setProjectName(e.target.value);
                      }}
                    />
                  </div>

                  <div className="mb-4">
                    <p className="mb-2 font-bold">Project Description</p>
                    <textarea
                      className="w-full rounded-xl bg-blackLight px-3 py-2 text-white outline-none transition-all duration-100 ease-in-out focus:border-primary"
                      placeholder="Project Description"
                      value={projectDescription}
                      maxLength={150}
                      onChange={(e) => {
                        setProjectDescription(e.target.value);
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex border-t border-t-blackLight p-5">
              <button
                onClick={validateProject}
                className={`${validated ? "bg-primary" : "bg-blackLighter"} ${disable2 ? "cursor-not-allowed" : ""} mr-auto h-max w-max rounded-full px-3 py-2 font-semibold text-white transition-all duration-100 ease-in-out`}
              >
                Validate Project
              </button>
              <button
                onClick={createProject}
                className={`${projectReady ? "bg-primary" : "bg-blackLighter"} ${disable ? "cursor-not-allowed" : ""} ml-auto h-max w-max rounded-full px-3 py-2 font-semibold text-white transition-all duration-100 ease-in-out`}
              >
                Create Project
              </button>
            </div>
          </div>
        </div>
      </ModalContent>
    </Modal>
  );
}

async function CheckRepositoryRequirements({
  repo_id,
  owner,
  repo_name,
  user_id,
  installationId,
}: {
  repo_id: any;
  owner: any;
  repo_name: any;
  user_id: any;
  installationId: string;
}) {
  /* 
    Repository Requirements:
    - Repository must be public
    - Repository must have a README.md file with a #Colliseam tag  
  */
  try {
    const response = await fetch(
      `/api/github/check-requirements?repo_id=${repo_id}&user_id=${user_id}&owner=${owner}&repo_name=${repo_name}&installation_id=${installationId}`,
    );
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(error);
  }
}
