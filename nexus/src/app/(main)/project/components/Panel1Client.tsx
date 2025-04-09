"use client";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { useState, useEffect } from "react";
import RequestPanel from "@/app/(main)/project/components/RequestPanel";
import QuestionaireDNE from "@/app/(main)/project/components/QuestionaireDNE";
import { HiDotsHorizontal } from "react-icons/hi";
import { Report, Settings } from "@/app/(main)/ui/components/postIcons";
import { Modal, ModalContent, useDisclosure, Dropdown, DropdownMenu, DropdownTrigger, DropdownItem } from "@heroui/react";
import { useVisibility } from "@/lib/store/zustand/visibility";
import { useUser } from "@/lib/store/zustand/user";
import { useProject } from "@/lib/store/zustand/project";

export default function Panel1Client({
  isMember,
  role,
  owner,
  tags = [],
  prjName,
}: {
  isMember: boolean;
  role: string;
  owner: string;
  tags: string[];
  prjName: string;
}) {
  const supabase = createClient();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [isOwner, setIsOwner] = useState(false);
  const [projectOwner, setProjectOwner] = useState("");
  const [questionaireExists, setQuestionaireExists] = useState(true); // Boolean for if questionaire exists
  const [submitted, setSubmitted] = useState(false); // Boolean for if user has submitted a request to join
  const [numRequests, setNumRequests] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const { isVisible, toggleVisibility } = useVisibility();
  const { user } = useUser();
  const { project, setProjectName } = useProject();
  const [isOpen2, setOpen2] = useState(false);

  const changeVisibility = () => {
    setOpen2(!isOpen2);
  };

  const getProjectOwner = async () => {
    const { data, error } = await supabase.from("profiles").select("username").eq("id", owner).single();
    if (error) throw error;
    if (!data) return;
    setProjectOwner(data.username!);

    setIsOwner(owner.toString() === user?.id);
  };

  const checkQuestionaire = async () => {
    try {
      const { data, error } = await supabase.from("project_questionaire").select("*").eq("project_name", prjName).single();

      if (error) {
        console.log("Error finding if user submitted questionaire:", error.message);
        return false;
      }

      if (data && data.questions !== null) {
        const questionsArray = Array.isArray(data.questions) ? data.questions : [];
        setQuestionaireExists(questionsArray.length > 0 && questionsArray[0] !== "");

        let submissions = Object.keys(data?.responses || {});
        setSubmitted(submissions.find((id) => id === user?.id) !== undefined);
        console.log("Submitted:", submitted);
      }
    } catch (error) {
      console.error("Error finding if questionaire exists:", error);
    }
  };

  const checkActiveQuestionaire = async () => {
    try {
      let activeQuestions = false;
      let count = 0;
      const { data, error } = await supabase.from("project_questionaire_responses").select("status").eq("project_name", prjName);
      if (error) throw error;
      // console.log("Status data", data);
      if (data) {
        data.map((response) => {
          if (response.status === "pending") {
            activeQuestions = true;
            count++;
          }
          return activeQuestions;
        });
        setNumRequests(count);
      }
      setIsLoaded(true);
      return activeQuestions;
    } catch (error) {
      console.log("Error getting project quesitonaires (checkActiveQuestionaire)", error);
    }
  };

  useEffect(() => {
    getProjectOwner();
    checkQuestionaire();
    checkActiveQuestionaire();
  });

  useEffect(() => {
    if (prjName) {
      setProjectName(prjName);
    }
  }, [prjName, setProjectName]);

  return (
    <>
      <div className="flex items-center gap-3">
        {!isMember && !submitted && questionaireExists && isLoaded && (
          <>
            <button
              onClick={onOpen}
              className="w-full rounded-full border border-blackLight px-4 py-2 duration-300 ease-in-out hover:bg-white hover:text-black"
            >
              <h1 className="text-sm font-bold">Request to Join</h1>
            </button>
          </>
        )}
        {!submitted && !questionaireExists && !isMember && !isOwner && isLoaded && (
          <button onClick={changeVisibility} className="w-full rounded-full border border-blackLight px-4 py-2 hover:bg-white hover:text-black">
            <h1 className="text-sm font-bold">Requests Unavailable</h1>
          </button>
        )}
        {submitted && !isMember && isLoaded && (
          <button
            className="disabled hover:text-blackhover:bg-white w-full rounded-full border border-blackLight px-4 py-2 hover:cursor-default hover:bg-white hover:text-black"
            title="Your application has been submitted. Please wait for the owner to accept or reject your request."
          >
            <h1 className="text-sm font-bold">Application Submitted</h1>
          </button>
        )}
        {isMember && isLoaded && (
          <Link
            href={`/project/${prjName}/dashboard`}
            className="flex w-full items-center justify-center rounded-full border border-blackLight px-4 py-2 hover:bg-white hover:text-black"
          >
            <h1 className="text-sm font-bold">Enter Project</h1>
          </Link>
        )}
        <div className={`${!isLoaded && "visible animate-pulse"} hidden w-full rounded-full bg-blackLighter px-4 py-2`} />
        <Dropdown
          placement="bottom-end"
          shouldBlockScroll={false}
          classNames={{
            content: "p-0",
          }}
          offset={0}
        >
          <DropdownTrigger>
            <button className="flex items-center justify-center rounded-full border border-blackLight p-2 font-semibold text-white hover:bg-white hover:text-black">
              <HiDotsHorizontal className="text-2xl hover:text-black" />
            </button>
          </DropdownTrigger>
          <DropdownMenu
            itemClasses={{
              base: "rounded-lg hover:bg-blackLight text-white",
              title: "text-sm font-semibold flex gap-1.5 items-center",
            }}
            classNames={{
              base: "p-0",
              list: "bg-black border border-blackLight rounded-xl overflow-hidden p-2",
            }}
          >
            {!isOwner ? (
              <DropdownItem key="share" className="text-white" textValue="Share Project">
                <button
                  onClick={() => navigator.clipboard.writeText(`https://nexdev.org/project/${prjName}`)}
                  className="flex w-full items-center space-x-2"
                >
                  <p className="mr-4">Share</p>
                </button>
              </DropdownItem>
            ) : null}
            {!isOwner ? (
              <DropdownItem key="contact" className="text-white" textValue="Contact Owner">
                <Link href={`/messages/u/${projectOwner}`} className="flex w-full items-center space-x-2">
                  <p className="mr-4">Contact Owner</p>
                </Link>
              </DropdownItem>
            ) : null}
            {isOwner ? (
              <DropdownItem key="settings" className="text-white" textValue="Settings">
                <Link href={`/project/${prjName}/settings`} className="flex w-full items-center space-x-2">
                  <Settings />
                  <p className="mr-4">Settings</p>
                </Link>
              </DropdownItem>
            ) : null}
            {!isMember ? (
              <DropdownItem key="report" className="text-danger" textValue="Report">
                <Report />
                Report Project
              </DropdownItem>
            ) : null}
          </DropdownMenu>
        </Dropdown>
      </div>
      <div className={`${numRequests > 0 ? "" : "hidden"}`}>
        {isMember && (role !== "member" && role !== "") && numRequests > 0 && (
          <>
            <br />
            <button
              onClick={() => toggleVisibility(!isVisible)}
              className="flex w-full items-center justify-center border border-blackLight px-4 py-2 hover:bg-white hover:text-black"
            >
              <h1 className="text-sm font-bold">{numRequests} New Request</h1>
            </button>
          </>
        )}
      </div>
      {questionaireExists && (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
          <ModalContent>
            {(onClose) => (
              <RequestPanel
                prjName={prjName}
                projectID={project?.id}
                prjOwner={projectOwner}
                ownerID={owner}
                tags={tags}
                submited={submitted}
                onClose={onClose}
              />
            )}
          </ModalContent>
        </Modal>
      )}
      {!questionaireExists && (
        <Modal isOpen={isOpen2} onOpenChange={changeVisibility} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
          <ModalContent>{(onClose) => <QuestionaireDNE onClose={onClose} />}</ModalContent>
        </Modal>
      )}
    </>
  );
}
