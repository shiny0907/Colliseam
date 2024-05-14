// 'use client'
import AvatarPic from "@/app/accounts/settings/components/AvatarPic"
import CommunityItem from "@/app/home/components/communities-item"
import ForYouItem from "@/app/home/components/foryou-item"
import Home from '../../../../public/icons/home_1x.webp'
import Dropdown from '../../../../public/icons/forward_1x.webp'
import Bookmark from '../../../../public/icons/bookmark_1x.webp'
import {AlbulaPro, AlbulaRegular, AlergiaWideBold} from '@/utils/fonts/font'
import Link from 'next/link'
import Image from 'next/image'

export default function ProfileQuickLinks({ uid, url, username, aboutme}) {

    return (
        <div className="text-[#1E1E1E] h-svh overflow-y-scroll w-72 pb-2 p-4 border-r-gray-400 border-opacity-50 border-2 border-y-0 border-l-0 flex flex-col justify-between">
            
            <div className={`${AlbulaPro.className} flex flex-col items-center mt-6 space-y-4`}>
                <div className="flex items-center h-max">
                    <Image src={Home} width={20} height={'auto'} className="mb-1 transition-all duration-150 ease-in-out hover:cursor-pointer"/>
                    <Link href="">Home</Link>
                </div>
                <div className="flex"><Link href="">Trending</Link></div>
                <div className="flex"><Link href="">Jobs</Link></div>
                <div className=""><button className="bg-[#1736A6] text-white rounded-full px-4 py-2">Create Post +</button></div>
            </div>
            <div className={`${AlbulaPro.className} flex flex-col justify-center items-center mt-6 space-y-4
                border-y-gray-400 border-opacity-50 border-2 border-x-0 py-2
            `}>
                <div className="flex"><Link href="" className="text-lg">Communities (drpdwn)</Link> 
                <Image src={Dropdown} width={30} height={'auto'} className="transition-all duration-150 ease-in-out hover:rotate-180 hover:cursor-pointer"/> </div>
                <div className="flex flex-col space-y-4 justify-start self-start w-4/5">
                    <CommunityItem title={`Nexus`}/>
                    <CommunityItem title={`Nexus`}/>
                    <CommunityItem title={`Nexus`}/>
                    <CommunityItem title={`Nexus`}/>
                </div>
            </div>
            <div className={`${AlbulaPro.className} flex flex-col justify-center items-center mt-2
                border-b-gray-400 border-opacity-50 border-2 border-x-0 border-t-0 p-2
            `}>
                <div className="flex">
                    <Link href="" className="text-lg">Recent (drpdwn)</Link> 
                    <Image src={Dropdown} width={30} height={'auto'} className="transition-all duration-150 ease-in-out hover:rotate-180 hover:cursor-pointer"/> 
                </div>
            </div>
            
            <div className={`${AlbulaPro.className} flex flex-col justify-center items-center space-y-4 py-2`}>
                <div className="flex"><Link href="" className="text-lg">For you </Link> 
                <Image src={Dropdown} width={30} height={'auto'} className="transition-all duration-150 ease-in-out hover:rotate-180 hover:cursor-pointer"/> </div>
                <div className="flex flex-col space-y-4 justify-start self-start w-4/5">
                    <ForYouItem title={`Nexus`}/> {/* Fix problem with expanding div with different types of text */}
                    <ForYouItem title={`Nexus`}/>
                    <ForYouItem title={`Nexus`}/>
                    <ForYouItem title={`Nexus`}/>
                </div>
            </div>

            <div className="flex space-x-4 w-full items-center mt-auto self-start py-2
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
            </div>

        </div>
    )
}
