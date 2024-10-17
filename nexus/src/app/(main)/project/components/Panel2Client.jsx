"use client";
import { FiPlus } from "react-icons/fi";
import Search from "@/app/(main)/home/components/search";
import CreateProjectPost from "@/app/(main)/ui/functionality/createprojectpost";
import PersonalizedFeed from "@/app/(main)/(explore)/components/personalizedFeed";
import TaskCard from "./taskCard";


import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";

export default function Panel2Client({ project = [], userID }) {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  let isMember = false;

  project.list_members.forEach((member) => {
    if (member === userID) {
      isMember = true;
    }
  });

  return (
    <>
      <div className="sticky top-0 z-50 flex w-full place-items-center justify-center gap-3 bg-black px-3 py-5">
        <Search />
        {isMember && (
          <button
            onClick={onOpen}
            className="flex justify-center place-items-center w-[35%] items-center rounded-full border border-white/50 px-4 py-2 text-sm font-bold text-white hover:bg-white hover:text-black"
          >
            <FiPlus className="mr-2 text-sm font-bold w-[24px] h-[24px]" />
            New Project Post
          </button>
        )}
      </div>
      <div className="w-full border-t border-t-blackLight" />
      <div className="flex w-full flex-col space-y-4 pb-32 text-white">
        <PersonalizedFeed project={project.id} initialLimit={5} />
      </div>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
        <ModalContent>{(onClose) => <CreateProjectPost onClose={onClose} projectID={project.id} />}</ModalContent>
      </Modal>
    </>
  );
}
