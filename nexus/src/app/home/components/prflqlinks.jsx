'use client'
import AvatarPic from "@/app/accounts/settings/components/AvatarPic"
import {AlergiaWideBold} from '@/utils/fonts/font'
import {AlbulaPro} from '@/utils/fonts/font'
import Link from 'next/link'

export default function ProfileQuickLinks({ uid, url, username}) {

    return (
        <div className=" w-64 h-4/6 ml-12 mt-20 absolute p-2 pb-2 rounded-3xl bg-[#E6DACE]">
            <div className="flex flex-col items-center grow justify-between space-y-2 p-6">
                <AvatarPic
                    uid={uid ?? null}
                    url={"/" + url ?? "https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg"}
                    size={180}                            
                />
                <p className={`${AlbulaPro.className} text-xl `}>{username}</p>
            </div>
            <div className={`${AlbulaPro.className} flex flex-col items-center space-y-4 `}>
                <div><Link href="">Home</Link></div>
                <div><Link href="">Profile</Link></div>
                <div><Link href="">Favorites</Link></div>
                <div><Link href="">Courses</Link></div>
                <div><Link href="">Settings</Link></div>
            </div>

        </div>
    )
}