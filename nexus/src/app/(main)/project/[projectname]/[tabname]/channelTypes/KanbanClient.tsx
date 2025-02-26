"use client";

import { useState } from "react";
import Image from "next/image";
import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";
import TaskCard from "@/app/(main)/project/components/taskCard";
import CreateKanbanSection from "@/app/(main)/project/[projectname]/[tabname]/components/modals/CreateKanbanColumn";
// import CreateTask from "@/app/(main)/project/[projectname]/[tabname]/components/modals/CreateTask";
import kanban from "../../../../../../../public/icons/project-kanban.svg";

export default function KanbanClient({ channelID, boards, numSections }: { channelID: number; boards: any; numSections: number }) {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [isOpen2, setIsOpen2] = useState(false);
  const changeOpen = () => {
    setIsOpen2(!isOpen2);
  };

  const [columnID, setColumnID] = useState(0);
  const [chosenColumnID, setChosenColumnID] = useState(0);

  const changeColumnID = (id: number) => {
    setColumnID(id);
  };

  const changeChosenColumnID = (id: number) => {
    setChosenColumnID(id);
  };

  return (
    <>
      <div className="flex min-h-screen w-full flex-col pr-20">
        <nav className="flex justify-between border-b border-white/10 px-5 py-[1.247rem] text-white">
          <div className="flex items-center gap-2">
            <Image alt="Kanban Icon" className="size-6" src={kanban} />
            <h1 className="text-lg font-bold">{boards.project_channels.channel_name}</h1>
          </div>
        </nav>

        <div className="flex flex-shrink-0 flex-grow overflow-x-scroll scroll-smooth">
          <div className={`flex flex-shrink-0 flex-grow ${numSections === 0 ? "items-center justify-center" : "space-x-4 p-5 font-bold text-white"}`}>
            {numSections === 0 && (
              <div className="flex h-full w-full flex-col items-center justify-center space-y-4 text-white">
                <h1 className="text-xl font-bold text-neutral-500">Welcome to the Kanban Board!</h1>
                <h1 className="text-xl font-bold text-neutral-500">This is where you can manage your tasks.</h1>
                <h1 className="text-center text-xl font-bold text-neutral-500">
                  You can start by creating a section title <br /> for your tasks to get started!
                </h1>
                <button
                  onClick={() => {
                    onOpen();
                  }}
                  className="rounded-full bg-primary px-4 py-2 font-bold text-white"
                >
                  Create Section
                </button>
              </div>
            )}
            {numSections !== 0 && (
              <>
                {boards.map((board: any) => (
                  <div key={board.id} className={`flex h-auto w-full flex-grow flex-col space-y-2 overflow-x-scroll`}>
                    <div className="mb-2 flex w-full items-center justify-between">
                      <h1 className="text-lg font-bold text-white">{board.kanban_board_column.title}</h1>
                      <button
                        onClick={() => {
                          // changeOpen();
                          alert("This feature is not yet available.");
                        }}
                      >
                        <svg className="stroke-white/50" width="20" height="20" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M17.5 7L17.5 28M28 17.5L7 17.5" strokeWidth="2.5" strokeLinecap="round" />
                        </svg>
                      </button>
                    </div>
                    {boards.map((board: any) => (
                      <div key={board.id} className={`flex space-x-4`}>
                        <TaskCard
                          title={board?.title}
                          description={board?.description}
                          tags={board?.tags}
                          assignedMembers={board?.assignedMembers}
                          priorityLevel={board?.priorityLevel}
                          dueDate={board.dueDate}
                        />
                      </div>
                    ))}
                  </div>
                ))}
                <div className="flex h-full w-full items-center justify-center">
                  <button
                    onClick={onOpen}
                    className="h-max rounded-full border-0 border-blackLighter bg-primary px-4 py-2 font-bold text-white transition-all duration-300 ease-in-out hover:border-2 hover:border-blackLighter hover:bg-black"
                  >
                    Create Section
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="xs" hideCloseButton scrollBehavior="inside">
        <ModalContent>{(onClose) => <CreateKanbanSection channelID={channelID} onClose={onClose} />}</ModalContent>
      </Modal>
      {/* <Modal isOpen={isOpen2} onOpenChange={changeOpen} backdrop="opaque" size="xs" hideCloseButton scrollBehavior="inside">
        <ModalContent>
          {(onClose) => <CreateTask columnID={chosenColumnID} channelID={channelID} onClose={onClose}  />}
        </ModalContent>
      </Modal> */}
    </>
  );
}
