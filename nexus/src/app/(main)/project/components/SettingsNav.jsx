'use client'
import { createClient } from '@/utils/supabase/client';
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

import { IoMdArrowRoundBack } from "react-icons/io";
import { Modal, ModalContent, useDisclosure, Dropdown, DropdownMenu, DropdownTrigger, DropdownItem } from "@nextui-org/react";


export default function SettingsNav() {
    const router = useRouter()
    const deleteModal = useDisclosure();
    let pathname = usePathname()
    let path = pathname.split('/')
    pathname = path[2]
    console.log(pathname)
    
    let links = [
        {name: 'General', path: `/project/${pathname}/settings`},
        {name: 'Members', path: `/project/${pathname}/settings/members`},
        {name: 'Privacy', path: `/project/${pathname}/settings/questionaire`},
        {name: 'Questionaire', path: `/project/${pathname}/settings/questionaire`},
    ]

    const deleteProject = async () => {
        const supabase = createClient();
        const { error } = await supabase
        .from('projects')
        .delete()
        .eq('name', pathname)
        if (error) {
            console.log(error)
        } else {
            console.log('Project deleted')
        }

        const { error: error3 } = await supabase
        .from('projects')
        .delete()
        .eq('project_name', pathname)
        if (error3) {
            console.log(error3)
        } else {
            console.log('Project Questionaire Deleted')
        }

        if(error3) throw error3

        const { data, error: error2 } = await supabase
            .storage
            .from('projects')
            .remove([`${pathname}`])
        if (error2) {
            console.log(error2)
        }
        router.push('/projects')
        router.refresh()
    }

    return(<>
        <div className="z-[60] p-5 w-60 sticky top-0 flex h-screen flex-shrink-0 flex-col items-center border-r border-r-blackLight bg-black text-white">
            <div className='flex flex-col space-y-2 text-white w-full'>
                {/* <div className='h-max'> */}
                    <Link href={`/project/${pathname}`} className='flex items-center space-x-1'>
                        <IoMdArrowRoundBack className='text-white text-xl font-bold mt-[0.5px]'/>
                        <h1 className='text-lg font-bold'>back</h1>
                    </Link>
                {/* </div> */}
                <h1 className='text-lg font-bold'>Project Settings</h1>
                {links.map((link, index) => (
                    <Link key={index} href={link.path} className='text-sm font-bold text-white hover:bg-blackLight rounded-2xl px-5 py-3'>
                        {link.name}
                    </Link>
                ))}
                <button onClick={deleteModal.onOpen} href={`/project/${pathname}/settings/delete`} className='flex text-red-600 text-sm font-bold hover:bg-blackLight rounded-2xl px-5 py-3'>
                    Delete Project
                </button>
            </div>

        </div>
        <Modal
            isOpen={deleteModal.isOpen}
            onOpenChange={deleteModal.onOpenChange}
            aria-label="Delete Post"
            classNames={{
            backdrop: "bg-white/10 backdrop-opacity-10",
            }}
            hideCloseButton
            size="sm"
        >
            <ModalContent>
                {(onClose) => (
                    <div className="mt-12 flex w-96 flex-col gap-5 rounded-xl border border-blackLight bg-black p-5 text-white">
                    <div className="flex flex-col items-center gap-5">
                        <div className="flex size-16 items-center justify-center rounded-full bg-[#D6382D] bg-opacity-15">
                        <svg width="35" height="48" viewBox="0 0 35 39" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path
                            d="M2.5 8.58088H32.5M13.75 28.4338V16.5221M21.25 28.4338V16.5221M25 36.375H10C7.92893 36.375 6.25 34.5973 6.25 32.4044V10.5662C6.25 9.46973 7.08947 8.58088 8.125 8.58088H26.875C27.9105 8.58088 28.75 9.46973 28.75 10.5662V32.4044C28.75 34.5973 27.0711 36.375 25 36.375ZM13.75 8.58088H21.25C22.2855 8.58088 23.125 7.69204 23.125 6.59559V4.61029C23.125 3.51385 22.2855 2.625 21.25 2.625H13.75C12.7145 2.625 11.875 3.51385 11.875 4.61029V6.59559C11.875 7.69204 12.7145 8.58088 13.75 8.58088Z"
                            stroke="#D6382D"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            />
                        </svg>
                        </div>

                        <h2 className="text-xl font-bold">Are you sure?</h2>
                        <p className="w-2/3 text-center text-sm font-semibold text-white/75">
                            This Project <span className=' text-red-500'>({pathname})</span> will delete immediately. This action cannot be undone.
                        </p>
                    </div>
                    <div className="flex gap-2.5 font-semibold">
                        <button className="flex w-full justify-center gap-1.5 rounded-full bg-blackLight py-2" onClick={onClose}>
                            Cancel
                        </button>
                        <button className="bg-danger flex w-full justify-center gap-1.5 rounded-full py-2" onClick={deleteProject}>
                            Delete
                        </button>
                    </div>
                    </div>
                )}
            </ModalContent>
        </Modal>
    </>
    )
}