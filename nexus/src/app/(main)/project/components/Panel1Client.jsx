'use client'
import { createClient } from '@/utils/supabase/client';
import { useState, useEffect } from 'react';
import RequestPanel from '@/app/(main)/project/components/RequestPanel'
import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";
import { HiDotsHorizontal } from "react-icons/hi";
import { getUsername } from '@/utils/importantfunctions2';

export default function Panel1Client({isMember, prjName, owner, tags={tags}}) {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [projectOwner, setProjectOwner] = useState('')
    const getProjectOwner = async () => {
        const supabase = createClient();
        const {data, error} = await supabase
        .from('profiles')
        .select('username')
        .eq('id', owner)
        // console.log(data[0].username)

        setProjectOwner(data[0].username)
    }

    useEffect(() => {
        getProjectOwner()
    })
    


    return(
        <>
            <div className="flex items-center space-x-3">
                <button onClick={onOpen} className="w-5/6 rounded-full border border-gray2 px-4 py-2 transition-colors duration-300 ease-in-out hover:bg-gray2">
                    {/* <Image href={Cursor} width={40} height={40} alt='cursor' /> */}
                    <h1 className="font-semibold text-white">{isMember === true ? 'Go to Chat' : 'Request to Join' }</h1>
                </button>
                <button className="flex  items-center justify-center rounded-full border border-gray2 p-2 font-semibold text-white transition-colors duration-300 ease-in-out hover:bg-gray2">
                <HiDotsHorizontal className="text-white text-2xl"/>
                </button>
            </div>
            <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
                <ModalContent>{(onClose) => <RequestPanel prjName={prjName} prjOwner={projectOwner} tags={tags} onClose={onClose} />}</ModalContent>
            </Modal>
        </>
    )
}