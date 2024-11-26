'use client'

import { useState, useEffect } from "react";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";
import { usePathname } from "next/navigation";

// componenets
import TaskCard from "@/app/(main)/project/components/taskCard";
import MembersList from "@/app/(main)/project/[projectname]/[tabname]/components/internalMembersList";
import CreateKanbanSection from "@/app/(main)/project/[projectname]/[tabname]/components/modals/createKanbanSection"
import CreateTask from '@/app/(main)/project/[projectname]/[tabname]/components//modals/createTask'

import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";

// svg icons
import kanban from "../../../../../../../public/icons/project-kanban.svg";
import { UserIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons";

export default function Kanban({ prjName, category, chName }) {
    const pathname = usePathname()
    const supabase = createClient()
    const [numSections, setNumSections] = useState(0);
    // const [category, setCategory] = useState(null);
    const [boards, setBoards] = useState([]);
    const [showMemberList, setShowMemberList] = useState(false);
    
    const [sectionTitle, setSectionTitle] = useState('')

    

    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    const [isOpen2, setIsOpen2] = useState(false)
    const changeOpen = () => {
        setIsOpen2(!isOpen2)
    }

    // const addSection = ({currentSection}) => {
    //     setSectionTitle(currentSection)
    //     changeOpen();
    // }

    const getBoards = async () => {
        if (!prjName || !category || !chName) {
            console.warn('Missing data for search:', { prjName, category, chName });
            return;
        }
        
        try {
            const { data, error } = await supabase
                .from('kanban_board')
                .select('*')
                .eq('identifier', `${prjName}_${category}_${chName}`);
                // .eq('pairedChannel', chName)

            if (error) {
                console.error('Error fetching boards:', error);
                throw error;
            }

            if (data) {
                // console.log('Fetched Boards:', data);
                setBoards(data);
            }
        } catch (error) {
            console.error('Error in getBoards function:', error);
        }
    };
    
    const getNumSections = async () => {
        try{
            const { data, error } = await supabase
                .from('kanban_board')
                .select('sectionTitle')
                .eq('identifier', `${prjName}_${category}_${chName}`);
            if(error){
                setNumSections(0)
                throw error
            }
            if(!error){
                // console.log('Number of Sections', data.length)
                setNumSections(data.length)
            }
        } catch(error) {
        console.error(error)
        }
    }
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
        
        const get = async () => { await getNumSections() };
        get();
    }, [prjName, pathname, chName]); // Add dependencies to ensure it runs when they change

    useEffect(() => {
        // console.log('Boards', boards);
        // if (boards.length > 0) {
        //     console.log('Boards identifier', boards[0].identifier);
        // } else {
        //     console.log('No boards available');
        // }
    }, [boards]);

    // Group boards by sectionTitle
    const groupedBoards = boards.reduce((acc, board) => {
        if (!acc[board.sectionTitle]) {
            acc[board.sectionTitle] = [];
        }
        acc[board.sectionTitle].push(board);
        return acc;
    }, {});

    return (<>
        <div className="flex flex-col min-h-screen ">
            <nav className="p-5 text-white font-bold top-0 w-full flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <Image alt="Kanban Icon" className="size-6" src={kanban} />
                    <h1 className="text-2xl">{chName}</h1>
                </div>
                <button onClick={() => setShowMemberList((prev) => !prev)}>
                    <UserIcon size={25} />
                </button>
            </nav>
            <div className="flex flex-grow">
                <div className={`flex flex-grow ${numSections === 0 ? 'items-center justify-center' : 'space-x-4 p-5 font-bold text-white'}`}>
                    {numSections === 0 && 
                        <div className="w-full h-full text-white flex flex-col space-y-4 items-center justify-center">
                            <h1 className="text-neutral-500 text-xl font-bold">Welcome to the Kanban Board!</h1>
                            <h1 className="text-neutral-500 text-xl font-bold">This is where you can manage your tasks.</h1>
                            <h1 className="text-neutral-500 text-xl font-bold text-center">You can start by creating a section title <br/> for your tasks to get started!</h1>
                            {/* <button onClick={} className="bg-primary font-bold text-white px-4 py-2 rounded-full">Create Section</button> */}
                            <button onClick={() => { onOpen; onOpenChange(false); }} className="bg-primary font-bold text-white px-4 py-2 rounded-full">Create Section</button>
                        </div>
                    }
                    {numSections !== 0 && 
                        <>
                        {Object.entries(groupedBoards).map(([sectionTitle, boards]) => (
                            <div key={sectionTitle} className="flex flex-col space-y-2 h-auto">
                                <div className="flex justify-between items-center mb-2">
                                    <h1 className="text-lg font-bold text-white">{sectionTitle}</h1>
                                    <button onClick={() => {changeOpen(); setSectionTitle(sectionTitle)}}>
                                        <svg className="stroke-white/50" width="20" height="20" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M17.5 7L17.5 28M28 17.5L7 17.5" strokeWidth="2.5" strokeLinecap="round" />
                                        </svg>
                                    </button>
                                </div>
                                {boards.map((board) => (
                                    <div key={board.id} className="flex">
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
                        <div className="w-full h-full flex items-center justify-center">
                            <button onClick={onOpen} className="bg-primary border-0 border-blackLighter hover:bg-black hover:border-2 hover:border-blackLighter transition-all duration-300 ease-in-out  font-bold text-white px-4 py-2 rounded-full h-max">Create Section</button>
                        </div>
                        </>
                    }
                </div>
                <div className={`transition-all duration-300 ${showMemberList ? 'w-1/2' : 'w-0'} overflow-hidden`}>
                    {showMemberList && <MembersList isExpandable={false} showTitle={false} />}
                </div>
            </div>
        </div>
        
        <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="xs" hideCloseButton scrollBehavior="inside">
            <ModalContent>{(onClose) => <CreateKanbanSection projectName={prjName} category={category} chName={chName} onClose={onClose} />}</ModalContent>
        </Modal>
        <Modal isOpen={isOpen2} onOpenChange={changeOpen}  backdrop="opaque" size="xs" hideCloseButton scrollBehavior="inside">
            <ModalContent>{(onClose) => <CreateTask projectName={prjName} sectionTitle={sectionTitle} category={category} chName={chName} onClose={onClose} />}</ModalContent>
        </Modal>
    </>)

}