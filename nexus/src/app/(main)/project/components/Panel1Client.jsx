"use client";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { useState, useEffect } from "react";

import RequestPanel from "@/app/(main)/project/components/RequestPanel";
import QuestionaireDNE from "@/app/(main)/project/components/QuestionaireDNE";

import { HiDotsHorizontal } from "react-icons/hi";
import { Share, Edit, Unhappy, Copy, Delete, Report, Settings } from "@/app/(main)/ui/components/postIcons";
import { Modal, ModalContent, useDisclosure, Dropdown, DropdownMenu, DropdownTrigger, DropdownItem } from "@nextui-org/react";

export default function Panel1Client({ isMember, prjName, owner, tags = { tags } }) {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [isOwner, setIsOwner] = useState(false);
  const [projectOwner, setProjectOwner] = useState("");
  const [questionaireExists, setQuestionaireExists] = useState(true); // Boolean for if questionaire exists
  const [submitted, setSubmitted] = useState(false); // Boolean for if user has submitted a request to join

  const [isOpen2, setOpen2] = useState();

  const changeVisibility = () => {
    setOpen2(!isOpen2);
  };

  const getProjectOwner = async () => {
    const supabase = createClient();
    const { data, error } = await supabase.from("profiles").select("username").eq("id", owner);
    setProjectOwner(data[0].username);

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    setIsOwner(owner.toString() === user?.id);
  };

  const checkQuestionaire = async () => {
    'use server'
    const supabase = createClient();
    console.log('Project name: ', prjName);
    try {
      const { data, error } = await supabase.from("project_questionaire").select("*").eq("project_name", prjName);
      console.log('Data:', data);
      if (error) throw error;
      if (data[0].questions[0] !== "") {
        setQuestionaireExists(true);
      }
      if (data[0].requestor_id !== null) {
        setSubmitted(true);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getProjectOwner();
    checkQuestionaire();
  });

  return (
    <>
      <div className="flex items-center space-x-3">
        {(!isMember && !submitted && questionaireExists) && (
          <>
              <button
                onClick={onOpen}
                className="w-5/6 rounded-full border border-white/50 px-4 py-2 transition-colors duration-300 ease-in-out hover:bg-gray2"
              >
                <h1 className="font-semibold text-white">Request to Join</h1>
              </button>
          </>
        )}
        {(!submitted && !questionaireExists && !isMember && !isOwner) && (
              <button
                onClick={changeVisibility}
                className="w-5/6 rounded-full border border-white/50 px-4 py-2 transition-colors duration-300 ease-in-out hover:bg-gray2"
              >
                <h1 className="font-semibold text-white">Requests Unavailable</h1>
              </button>
        )}
        {(submitted && !isMember) && (
          <button
            // onClick={changeVisibility}
            className="disabled w-5/6 rounded-full border border-white/50 px-4 py-2 transition-colors duration-300 ease-in-out hover:cursor-default"
            title="Your application has been submitted. Please wait for the owner to accept or reject your request."
          >
            <h1 className="font-semibold text-white/50">Application Submitted</h1>
          </button>
        )}
        {isMember && (
          <Link
            href={`/messages/projects/${prjName}`}
            className="flex w-5/6 items-center justify-center rounded-full border border-white/50 px-4 py-2 transition-colors duration-300 ease-in-out hover:bg-gray2"
          >
            <h1 className="font-semibold text-white">Go to Chat</h1>
          </Link>
        )}
        <Dropdown
          placement="bottom-end"
          shouldBlockScroll={false}
          classNames={{
            content: "p-0",
          }}
          offset={0}
        >
          <DropdownTrigger>
            <button className="flex items-center justify-center rounded-full border border-white/50 p-2 font-semibold text-white transition-colors duration-300 ease-in-out hover:bg-gray2">
              <HiDotsHorizontal className="text-2xl text-white" />
            </button>
          </DropdownTrigger>
          <DropdownMenu
            itemClasses={{
              base: "rounded-xl hover:bg-blackLight text-white",
              title: "text-sm font-semibold flex gap-1.5 items-center",
            }}
            classNames={{
              base: "p-0",
              list: "bg-black border border-blackLight rounded-xl overflow-hidden p-2",
            }}
          >
            {!isOwner && (
              <DropdownItem className="text-white" textValue="Contact Owner">
                <Link href={`/message/${projectOwner}`} className="flex w-full items-center space-x-2">
                  <p className="mr-4">Contact Owner</p>
                </Link>
              </DropdownItem>
            )}
            {isOwner && (
              <DropdownItem className="text-white" textValue="Settings">
                <Link href={`/project/${prjName}/settings`} className="flex w-full items-center space-x-2">
                  <Settings />
                  <p className="mr-4">Settings</p>
                </Link>
              </DropdownItem>
            )}
            {!isMember && (
              <DropdownItem className="text-danger" textValue="Report">
                <Report />
                Report Project
              </DropdownItem>
            )}
          </DropdownMenu>
        </Dropdown>
      </div>
      {questionaireExists && (
        <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
          <ModalContent>{(onClose) => <RequestPanel prjName={prjName} prjOwner={projectOwner} ownerID={owner} tags={tags} submited={submitted} onClose={onClose} />}</ModalContent>
        </Modal>
      )}
      {!questionaireExists && (
        <Modal isOpen={isOpen2} onOpenChange={changeVisibility} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
          <ModalContent>{(onClose) => <QuestionaireDNE onClose={changeVisibility} />}</ModalContent>
        </Modal>
      )}
    </>
  );
}