'use client'
import { createClient } from '@/utils/supabase/client';
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'

import { IoMdArrowRoundBack } from "react-icons/io";
import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";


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
        <div className=" z-0 p-5 w-60 sticky top-0 flex h-screen flex-shrink-0 flex-col items-center border-r border-r-blackLight bg-black text-white">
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
                <button onClick={deleteModal.onOpen} className='flex text-red-600 text-sm font-bold hover:bg-blackLight rounded-2xl px-5 py-3'>
                    <Link href="/projects">
                        Delete Project
                    </Link>
                </button>
            </div>
        </div>
    </>
    )
}