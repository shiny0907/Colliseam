'use client'
import { createClient } from '@/utils/supabase/client';

// Internal Components
import ProjectChat from '@/app/(main)/project/[projectname]/[tabname]/internal/projectChat'
import ProjectHome from './internal/projectHome'


// Components
import Search from '@/app/(main)/home/components/search'

export default function InternalPage({params}) {
    let capitalTabname = params.tabname.charAt(0).toUpperCase() + params.tabname.slice(1);

    const specialTabs = ['Dashboard', 'Chat', 'Settings']

    return (
        <>
            {!specialTabs.includes(capitalTabname) && 
                <div className="">
                    <div className="w-full flex items-center space-x-4 p-5 text-white font-bold">
                        <h1 className="text-2xl">{capitalTabname}</h1>
                        <Search />
                        <button className='px-3 py-1 font-bold border-2 border-blackLighter rounded-full hover:bg-white/10'>Start Meeting</button>
                    </div> 
                    <div className="w-full border border-blackLight" />
                </div>
            }
            {specialTabs.includes(capitalTabname) && specialTabs[0] === capitalTabname &&
            
                <div className="">
                    <div className="w-full flex items-center space-x-4 p-5 text-white font-bold">
                        {/* <h1 className="text-2xl">{capitalTabname}</h1> */}
                        <ProjectHome />
                    </div> 
                    <div className="w-full border border-blackLight" />
                </div>
            }
            {specialTabs.includes(capitalTabname) && specialTabs[1] === capitalTabname &&
            
                <div className="">
                    <div className="w-full flex items-center space-x-4 p-5 text-white font-bold">
                        <h1 className="text-2xl">{capitalTabname}</h1>
                        {/* <Search /> */}
                    </div> 
                    <div className="w-full border border-blackLight" />

                    <div className="w-full flex flex-grow mt-auto">
                        <ProjectChat />
                    </div>
                </div>
            }
            {specialTabs.includes(capitalTabname) && specialTabs[2] === capitalTabname &&
            
                <div className="">
                    <div className="w-full flex items-center space-x-4 p-5 text-white font-bold">
                        <h1 className="text-2xl">{capitalTabname}</h1>
                        <Search />
                    </div> 
                    <div className="w-full border border-blackLight" />

                    <div className="w-full p-5">


                    </div>
                </div>
            }
        </>
    )
}