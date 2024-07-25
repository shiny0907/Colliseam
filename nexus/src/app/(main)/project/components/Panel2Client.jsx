'use client'
import { FiPlus } from "react-icons/fi";

import CreateProjectPost from '@/app/(main)/ui/functionality/createprojectpost';

import Tag from '@/app/ui/components/Tag';
import Search from '@/app/(main)/home/components/search';
import PersonalizedFeed from '@/app/(main)/explore/components/personalizedFeed';

import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";

export default function Panel2Client({project = [], userID}) {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    let isMember = false;

    project.list_members.forEach(member => {
        if (member === userID) {
            isMember = true;
        }
    })
    
    return (
        <>
            <div className='flex space-x-6 py-6'>
                <Search/>
                {isMember &&
                    <button onClick={onOpen} className="flex items-center border-[#ffffff50] border-[1px] hover:bg-blackLight rounded-full duration-300 py-2.5 px-4
                        text-white font-bold
                        ">
                        <FiPlus className="text-xl mr-2"/>
                        New Project Post
                    </button>
                }
            </div>
            <div className='w-full border-t border-t-blackLight py-4'/>
            <div className='h-full px-4 flex flex-col space-y-4 mt-4 w-full bg-red-500 text-white'>
                wwwww
                <PersonalizedFeed project={project.id} initialLimit={5}/> 
            </div>
            <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
                <ModalContent>{(onClose) => <CreateProjectPost onClose={onClose} projectID={project.id} />}</ModalContent>
            </Modal>
        </>
    )
}