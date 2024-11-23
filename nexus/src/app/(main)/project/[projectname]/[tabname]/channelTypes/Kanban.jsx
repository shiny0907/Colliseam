'use client'

import { useState, useEffect } from "react";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";

// componenets
import TaskCard from "@/app/(main)/project/components/taskCard";
import MembersList from "@/app/(main)/project/[projectname]/[tabname]/components/internalMembersList";

// svg icons
import kanban from "../../../../../../../public/icons/project-kanban.svg";
import { UserIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons";

export default function Kanban({ prjName, chName }) {

    const [sectionNumber, setSectionNumber] = useState(0);
    const [showMemberList, setShowMemberList] = useState(false);

    return (<>
        <div className="flex flex-col min-h-screen">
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
                <div className={`flex flex-grow ${sectionNumber === 0 ? 'items-center justify-center' : 'space-x-4 p-5 font-bold text-white'}`}>
                    {sectionNumber === 0 && 
                        <div className="w-full h-full text-white flex flex-col space-y-4 items-center justify-center">
                            <h1 className="text-neutral-500 text-xl font-bold">Welcome to the Kanban Board!</h1>
                            <h1 className="text-neutral-500 text-xl font-bold">This is where you can manage your tasks.</h1>
                            <h1 className="text-neutral-500 text-xl font-bold text-center">You can start by creating a section title <br/> for your tasks to get started!</h1>
                            <button className="bg-primary font-bold text-white px-4 py-2 rounded-full">Create Section</button>
                        </div>
                    }
                </div>
                <div className={`transition-all duration-300 ${showMemberList ? 'w-1/2' : 'w-0'} overflow-hidden`}>
                    {showMemberList && <MembersList isExpandable={false} showTitle={false} />}
                </div>
            </div>
        </div>
    </>)

}