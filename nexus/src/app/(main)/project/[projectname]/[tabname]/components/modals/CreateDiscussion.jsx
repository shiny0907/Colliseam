'use client'

import { createClient } from "@/utils/supabase/client"
import { useState, useEffect } from 'react'

import { useRouter } from 'next/navigation'

export default function CreateDiscussion({ projectName, category, chName, onClose }) {

    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")

    const createDiscussion = () => {
        try{

        } catch (error) {

        }
    }


    return (
        <div className={`no-scrollbar top-0 flex flex-col h-full w-full items-center justify-center overflow-hidden`}>
            <div className="bg-black rounded-3xl border border-blackLighter p-5 w-[60rem] h-max flex flex-col space-y-2">

                <div className="flex flex-col space-y-2 w-full">
                    <h1 className="font-bold text-lg text-white">Create New Discussion</h1>
                    <div className="flex flex-col space-y-3">
                        <div className="flex flex-col space-y-2">
                            <h1 className="font-semibold text-white">Title<span className="text-red-500">*</span></h1>
                            <input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full h-10 p-4 bg-blackLight text-white border-transparent rounded-3xl focus:outline-none "
                            />
                        </div>
                        <div className="flex flex-col space-y-2">
                            <h1 className="font-semibold text-white">Description<span className="text-red-500">*</span></h1>
                            <input
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full h-10 p-4 bg-blackLight text-white border-transparent rounded-3xl focus:outline-none "
                            />
                        </div>
                    </div>
                </div>
                <div className="w-full flex ">
                    <button onClick={onClose} className='bg-blackLighter px-3 py-2 rounded-full h-max w-max font-semibold text-white'>
                        Cancel
                    </button>
                    <button className='ml-auto bg-primary px-3 py-2 rounded-full h-max w-max font-semibold text-white'>
                        Create
                    </button>
                </div>

            </div>
            
        </div>
    )

}