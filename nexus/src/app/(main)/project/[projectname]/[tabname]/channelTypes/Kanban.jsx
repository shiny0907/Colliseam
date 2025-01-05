"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";
import { usePathname } from "next/navigation";

// componenets
import TaskCard from "@/app/(main)/project/components/taskCard";
import CreateKanbanSection from "@/app/(main)/project/[projectname]/[tabname]/components/modals/CreateKanbanSection";
import KanbanClient from "@/app/(main)/project/[projectname]/[tabname]/channelTypes/KanbanClient";
import CreateTask from "@/app/(main)/project/[projectname]/[tabname]/components/modals/CreateTask";

import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";

// svg icons
import kanban from "../../../../../../../public/icons/project-kanban.svg";

export default function Kanban({ prjName, category, chName }) {
  const pathname = usePathname();
  const supabase = createClient();
  const [numSections, setNumSections] = useState(0);
  const [boards, setBoards] = useState([]);
  const [sectionTitle, setSectionTitle] = useState("");

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const [isOpen2, setIsOpen2] = useState(false);
  const changeOpen = () => {
    setIsOpen2(!isOpen2);
  };

  const getBoards = async () => {
    if (!prjName || !category || !chName) {
      console.warn("Missing data for search:", { prjName, category, chName });
      return;
    }

    try {
      const { data, error } = await supabase.from("kanban_board").select("*").eq("identifier", `${prjName}_${category}_${chName}`);
      // .eq('pairedChannel', chName)

      if (error) {
        console.error("Error fetching boards:", error);
        throw error;
      }

      if (data) {
        // console.log('Fetched Boards:', data);
        setBoards(data);
      }
    } catch (error) {
      console.error("Error in getBoards function:", error);
    }
  };

  const getNumSections = async () => {
    try {
      const { data, error } = await supabase.from("kanban_board").select("sectionTitle").eq("identifier", `${prjName}_${category}_${chName}`);
      if (error) {
        setNumSections(0);
        throw error;
      }
      if (!error) {
        console.log("Number of Sections", data.length);
        setNumSections(data.length);
      }
    } catch (error) {
      console.error(error);
    }
  };
  // getBoards()

  useEffect(() => {
    // console.log('Project Name', prjName);
    // console.log('Channel Name', chName);
    // let category = pathname.split('/')[3];
    // setCategory(category);-
    // console.log('Category', category);

    // Trigger getBoards only when all required data is available
    if (prjName && category && chName) {
      getBoards();
    }

    const get = async () => {
      await getNumSections();
    };
    get();
  }, [prjName, pathname, chName]); // Add dependencies to ensure it runs when they change

  useEffect(() => {}, [boards]);

  // Group boards by sectionTitle
  const groupedBoards = boards.reduce((acc, board) => {
    if (!acc[board.sectionTitle]) {
      acc[board.sectionTitle] = [];
    }
    acc[board.sectionTitle].push(board);
    return acc;
  }, {});

  return (
    <>
      <div className="flex min-h-screen w-full flex-col pr-20">
        <nav className="flex justify-between border-b border-white/10 px-5 py-[1.247rem] text-white">
          <div className="flex items-center gap-2">
            <Image alt="Kanban Icon" className="size-6" src={kanban} />
            <h1 className="text-lg font-bold">{chName}</h1>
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
                    onOpen;
                    onOpenChange(false);
                  }}
                  className="rounded-full bg-primary px-4 py-2 font-bold text-white"
                >
                  Create Section
                </button>
              </div>
            )}
            {numSections !== 0 && (
              <>
                {Object.entries(groupedBoards).map(([sectionTitle, boards]) => (
                  <div key={sectionTitle} className={`flex h-auto w-full flex-grow flex-col space-y-2 overflow-x-scroll`}>
                    <div className="mb-2 flex w-full items-center justify-between">
                      <h1 className="text-lg font-bold text-white">{sectionTitle}</h1>
                      <button
                        onClick={() => {
                          changeOpen();
                          setSectionTitle(sectionTitle);
                        }}
                      >
                        <svg className="stroke-white/50" width="20" height="20" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M17.5 7L17.5 28M28 17.5L7 17.5" strokeWidth="2.5" strokeLinecap="round" />
                        </svg>
                      </button>
                    </div>
                    {boards.map((board) => (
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
        <ModalContent>
          {(onClose) => <CreateKanbanSection projectName={prjName} category={category} chName={chName} onClose={onClose} />}
        </ModalContent>
      </Modal>
      <Modal isOpen={isOpen2} onOpenChange={changeOpen} backdrop="opaque" size="xs" hideCloseButton scrollBehavior="inside">
        <ModalContent>
          {(onClose) => <CreateTask projectName={prjName} sectionTitle={sectionTitle} category={category} chName={chName} onClose={onClose} />}
        </ModalContent>
      </Modal>
    </>
  );
}
