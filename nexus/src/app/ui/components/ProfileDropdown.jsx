'use client'

import Image from 'next/image'
import Link from 'next/link'

import { createClient } from '@/utils/supabase/client'
import AvatarPic from "@/app/accounts/settings/components/AvatarPic";

import Edit from '../../../../public/icons/prfldrop-edit.svg'
import DarkMode from '../../../../public/icons/prfldrop-darkmode.svg'
import Profile from '../../../../public/icons/prfldrop-profile.svg'
import Settings from '../../../../public/icons/prfldrop-settings.svg'
import Logout from '../../../../public/icons/prfldrop-logout.svg'

const supabase = createClient()

export default function ProfileDropdown({ visibility, avatarUrl, uuid, username }) {
    return (
        visibility && (
            <div className="absolute -right-3 mt-2 w-56 bg-white shadow-lg rounded-lg select-none">
                <div className='flex flex-col items-center justify-center space-y-5 p-4 relative'>
                    <div className='flex flex-col items-center justify-center space-y-2 '>
                        <AvatarPic
                            uid={uuid ?? null}
                            url={"/" + avatarUrl ?? "https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg"}
                            size={75}
                        />
                        <p className='font-bold text-xl'>{username}</p>
                        <div className='flex space-x-2 w-full px-3 py-1 border-2 border-[#1E1E1E] rounded-full'>
                            <Image src={Edit} alt='Edit Icon' width={20} height={'auto'} />
                            <button className='w-full'>Edit your Profile</button>
                        </div>
                    </div>
                    <hr className='absolute left-0 right-0 border-[#1E1E1E] border-opacity-10' style={{ top: '68.5%', transform: 'translateY(-50%)' }} />
                    <div className='w-full flex flex-col items-center justify-center space-y-2 '>
                        <div className='mr-auto w-full flex justify-start space-x-2 transition-all duration-100 ease-in-out hover:cursor-pointer hover:bg-[#1E1E1E] hover:bg-opacity-10 rounded-xl px-3 py-1'>
                            <Image src={DarkMode} alt='Edit' width={20} height={20} />
                            <p>Dark Mode</p>
                        </div>
                        <Link href={`/profile/${username}`} className='mr-auto w-full flex space-x-2 transition-all duration-100 ease-in-out hover:cursor-pointer hover:bg-[#1E1E1E] hover:bg-opacity-10 rounded-xl px-3 py-1'>
                            <Image src={Profile} alt='Edit' width={20} height={20} />
                            <p>My Profile</p>
                        </Link>
                        <Link href='/accounts/settings' className='mr-auto w-full flex space-x-2 transition-all duration-100 ease-in-out hover:bg-[#1E1E1E] hover:cursor-pointer hover:bg-opacity-10 rounded-xl px-3 py-1'>
                            <Image src={Settings} alt='Edit' width={20} height={20} />
                            <p>Settings</p>
                        </Link>
                        <div className='mr-auto w-full flex space-x-2 transition-all duration-100 ease-in-out hover:bg-[#1E1E1E] hover:cursor-pointer hover:bg-opacity-10 rounded-xl px-3 py-1'>
                            <Image src={Edit} alt='Edit' width={20} height={20} />
                            <form action="/auth/signout" method="post">
                                <button className='w-full'>Logout</button>
                            </form>
                        </div>
                        {/* <div>
                            <form action="/auth/signout" method="post">
                                <button className='hover:bg-[#1E1E1E] hover:bg-opacity-10 rounded-xl px-3 py-1'>Sign Out</button>
                            </form>
                        </div> */}
                    </div>
                </div>
            </div>
        )
    )
}
