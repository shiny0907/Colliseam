'use client'
import Link from 'next/link';

export default function SideNav() {

    const docPgs = [
        { name: "Solo Learn", },
        { name: "Topics", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", },
        { name: "Main", }
    ]


    return (
        <div className="text-[#1E1E1E]  h-svh overflow-y-scroll w-72 pb-2 p-4 border-r-gray-400 border-opacity-50 border-2 border-y-0 border-l-0 flex flex-col justify-between">
            
            {/* <LeftPnlSect1/>
            <LeftPnlCommunities/>
            <LeftPnlRecent/>
            <LeftPnlForYou/> */}

            {/* <div className="flex space-x-4 w-full items-center mt-auto self-start py-2
                border-t-gray-400 border-opacity-50 border-2 border-x-0 border-b-0
            ">
                <div className="flex self-start">
                    <AvatarPic
                        uid={uid ?? null}
                        url={"/" + url ?? "https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg"}
                        size={50}                         
                    />
                </div>
                <div className="flex flex-col items-center" >
                    <h1 className={`${AlbulaPro.className} text-lg`}>{username}</h1>
                    <h1 className={`${AlbulaPro.className} text-[#1E1E1E80] opacity-55 ml-2`}>@{username}</h1>
                </div>
            </div> */}

        </div>
    );
}