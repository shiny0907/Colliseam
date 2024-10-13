"use client";
import { FiPlus } from "react-icons/fi";
import Search from "@/app/(main)/home/components/search";
import CreateProjectPost from "@/app/(main)/ui/functionality/createprojectpost";
import PersonalizedFeed from "@/app/(main)/(explore)/components/personalizedFeed";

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
      <div className="no-scrollbar gap-3 w-full flex py-5 px-3 justify-center place-items-center">
        <Search />
        {isMember && (
          <button
            onClick={onOpen}
            className="flex items-center rounded-full border border-white/50 px-4 py-2 w-[35%] font-bold text-sm text-white hover:bg-white hover:text-black"
          >
            <FiPlus className="mr-2 font-bold text-sm" />
            New Project Post
          </button>
        )}
      </div>
      <div className="w-full border-t border-t-blackLight py-1" />
      <div className="flex h-screen w-full flex-col space-y-4 text-white overflow-auto pb-32">
        <PersonalizedFeed project={project.id} initialLimit={5} />
      </div>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
        <ModalContent>{(onClose) => <CreateProjectPost onClose={onClose} projectID={project.id} />}</ModalContent>
      </Modal>
    </>
  );
}
