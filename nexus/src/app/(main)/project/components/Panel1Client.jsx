'use client'
import { createClient } from '@/utils/supabase/client';
import Link from 'next/link'
import { useState, useEffect } from 'react';

import RequestPanel from '@/app/(main)/project/components/RequestPanel'
import QuestionaireDNE from '@/app/(main)/project/components/QuestionaireDNE'

import { HiDotsHorizontal } from "react-icons/hi";
import { Share, Edit, Unhappy, Copy, Delete, Report, Settings } from "@/app/(main)/ui/components/postIcons";
import { Modal, ModalContent, useDisclosure, Dropdown, DropdownMenu, DropdownTrigger, DropdownItem } from "@nextui-org/react";

export default function Panel1Client({isMember, prjName, owner, tags={tags}}) {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [isOwner, setIsOwner] = useState(false)
    const [projectOwner, setProjectOwner] = useState('')
    const [questionaireExists, setQuestionaireExists] = useState(false)
    const [submitted, setSubmitted] = useState(false)

    const [isOpen2, setOpen2] = useState();

    const changeVisibility = () => {
        setOpen2(!isOpen2);
    }

    const getProjectOwner = async () => {
        const supabase = createClient();
        const {data, error} = await supabase
        .from('profiles')
        .select('username')
        .eq('id', owner)
        setProjectOwner(data[0].username)

        const {data : {user}, error: userError} = await supabase.auth.getUser();
        setIsOwner(owner.toString() === user?.id)
    }

    const checkQuestionaire = async () => {
        const supabase = createClient();
        try{
            const {data, error} = await supabase
            .from('project_questionaire')
            .select('*')
            .eq('project_name', prjName)
            if(error) throw error
            if (data.questions[0] !== "") {
                setQuestionaireExists(true)
            }
            if(data.requestor_id !== null) {
                setSubmitted(true)
            }
        } catch(error){
            console.log(error)
        }
    }



    

    useEffect(() => {
        getProjectOwner()
        checkQuestionaire()
    })
    


    return(
        <>
            <div className="flex items-center space-x-3">
                {submitted === false && 
                    <>
                        {questionaireExists &&
                            <>
                                {isMember === false &&
                                    <button onClick={onOpen} className="w-5/6 rounded-full border border-white/50 px-4 py-2 transition-colors duration-300 ease-in-out hover:bg-gray2">
                                        <h1 className="font-semibold text-white">Request to Join</h1>
                                    </button>
                                }
                            </>
                        }
                        {!isOwner &&

                            <>
                                {questionaireExists === false &&
                                    <button onClick={changeVisibility} className="w-5/6 rounded-full border border-white/50 px-4 py-2 transition-colors duration-300 ease-in-out hover:bg-gray2">
                                        <h1 className="font-semibold text-white">Requests Unavailable</h1>
                                    </button>  
                                }  
                            </>            
                        }
                    </>
                }
                {submitted === true &&

                    <button onClick={changeVisibility} className="disabled w-5/6 rounded-full border border-white/50 px-4 py-2 transition-colors duration-300 ease-in-out hover:bg-gray2">
                        <h1 className="font-semibold text-white">Application Submitted</h1>
                    </button>  
                }
                {isMember === true &&
                    <Link href={`/messages/projects/${prjName}`} className="flex items-center justify-center w-5/6 rounded-full border border-white/50 px-4 py-2 transition-colors duration-300 ease-in-out hover:bg-gray2">
                        <h1 className="font-semibold text-white">Go to Chat</h1>
                    </Link>
                }
                <Dropdown
                    placement="bottom-end"
                    shouldBlockScroll={false}
                    classNames={{
                    content: "p-0",
                    }}
                    offset={0}
                >
                    <DropdownTrigger>
                        <button className="flex  items-center justify-center rounded-full border border-white/50 p-2 font-semibold text-white transition-colors duration-300 ease-in-out hover:bg-gray2">
                            <HiDotsHorizontal className="text-white text-2xl"/>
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
                        {!isOwner &&
                            <DropdownItem className='text-white' textValue="Contact Owner">
                                <Link href={`/message/${projectOwner}`} className='flex items-center space-x-2 w-full'>
                                    <p className='mr-4'>Contact Owner</p>
                                </Link>
                            </DropdownItem>
                        }
                        {isOwner &&
                            <DropdownItem className='text-white' textValue="Settings">
                                <Link href={`/project/${prjName}/settings`} className='flex items-center space-x-2 w-full'>
                                    <Settings/>
                                    <p className='mr-4'>Settings</p>
                                </Link>
                            </DropdownItem>
                        }
                        {!isMember &&
                            <DropdownItem className="text-danger" textValue="Report">
                                <Report />
                                Report Project
                            </DropdownItem>
                        }
                    </DropdownMenu>
                </Dropdown>
            </div>
            {questionaireExists &&
                <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
                    <ModalContent>{(onClose) => <RequestPanel prjName={prjName} prjOwner={projectOwner} tags={tags} onClose={onClose} />}</ModalContent>
                </Modal>
            }
            {!questionaireExists &&
                <Modal isOpen={isOpen2} onOpenChange={changeVisibility} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
                    <ModalContent>{(onClose) => <QuestionaireDNE onClose={changeVisibility} />}</ModalContent>
                </Modal>
            }
            
        </>
    )
}