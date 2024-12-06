"use client";

import { useState, useEffect } from "react";

import CreateTask from "@/app/(main)/project/[projectname]/[tabname]/components/modals/CreateTask";

import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";

export default function CreateKanbanSection({ projectName, category, chName, onClose }) {
  const [sectionTitle, setSectionTitle] = useState("");

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  return (
    <>
      <div className={`no-scrollbar top-0 flex h-full w-full items-center justify-center overflow-hidden`}>
        <div className="flex h-max w-full flex-col space-y-4 overflow-hidden rounded-3xl border-2 border-blackLighter bg-black p-4">
          <h1 className="text-xl font-bold text-white">Section Title</h1>
          <input
            onChange={(e) => {
              setSectionTitle(e.target.value);
            }}
            placeholder="To Do"
            className="h-10 w-full rounded-3xl border border-transparent bg-blackLight p-4 text-white/50 placeholder:text-white/50 focus:border-white/50 focus:outline-none"
          />
          <div className="flex w-full justify-center">
            <button onClick={onOpen} className="w-1/2 rounded-full bg-primary px-4 py-2 font-bold text-white">
              Create
            </button>
          </div>
        </div>
      </div>

      <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="xs" hideCloseButton scrollBehavior="inside">
        <ModalContent>
          {(onClose) => <CreateTask projectName={projectName} sectionTitle={sectionTitle} category={category} chName={chName} onClose={onClose} />}
        </ModalContent>
      </Modal>
    </>
  );
}
