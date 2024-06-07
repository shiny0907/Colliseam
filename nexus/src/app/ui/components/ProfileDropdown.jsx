"use client";

import Image from "next/image";
import Link from "next/link";

import { createClient } from "@/utils/supabase/client";
import AvatarPic from "@/app/accounts/settings/components/AvatarPic";

import Edit from "../../../../public/icons/prfldrop-edit.svg";
import DarkMode from "../../../../public/icons/prfldrop-darkmode.svg";
import Profile from "../../../../public/icons/prfldrop-profile.svg";
import Settings from "../../../../public/icons/prfldrop-settings.svg";
import Logout from "../../../../public/icons/prfldrop-logout.svg";

const supabase = createClient();

export default function ProfileDropdown({ visibility, avatarUrl, uuid, username }) {
  return (
    visibility && (
      <div className="absolute -right-3 mt-2 w-64 bg-white shadow-lg rounded-lg select-none text-black">
        <div className="flex flex-col items-center justify-center space-y-4 py-6 relative w-full">
          <div className="flex flex-col items-center justify-center space-y-2 px-6">
            <AvatarPic
              uid={uuid ?? null}
              url={"/" + avatarUrl ?? "https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg"}
              size={75}
            />
            <p className="font-bold text-2xl">{username}</p>
          </div>
          <div className="w-full pb-2 px-4">
            <div className="flex items-center justify-center py-2 border-[1px] selection:border-[#1E1E1E]/50 rounded-full">
              <Image src={Edit} alt="Edit Icon" width={20} height={"auto"} />
              <button className="ml-2 font-bold">Edit your Profile</button>
            </div>
          </div>
          {/* <hr className="border-b-[1px]"></hr> */}
          <div className="w-full flex flex-col items-center justify-center space-y-2 font-medium border-t border-[#1E1E1E] border-opacity-10 pt-4 px-6">
            <div className="mr-auto w-full flex justify-start space-x-2 transition-all duration-100 ease-in-out hover:cursor-pointer hover:bg-[#1E1E1E] hover:bg-opacity-10 rounded-xl px-3 py-1">
              <Image src={DarkMode} alt="Edit" width={20} height={20} />
              <p>Dark Mode</p>
            </div>
            <Link
              href={`/profile/${username}`}
              className="mr-auto w-full flex space-x-2 transition-all duration-100 ease-in-out hover:cursor-pointer hover:bg-[#1E1E1E] hover:bg-opacity-10 rounded-xl px-3 py-1"
            >
              <Image src={Profile} alt="Edit" width={20} height={20} />
              <p>My Profile</p>
            </Link>
            <Link
              href="/accounts/settings"
              className="mr-auto w-full flex space-x-2 transition-all duration-100 ease-in-out hover:bg-[#1E1E1E] hover:cursor-pointer hover:bg-opacity-10 rounded-xl px-3 py-1"
            >
              <Image src={Settings} alt="Edit" width={20} height={20} />
              <p>Settings</p>
            </Link>
            <div className="mr-auto w-full flex space-x-2 transition-all duration-100 ease-in-out hover:bg-[#1E1E1E] hover:cursor-pointer hover:bg-opacity-10 rounded-xl px-3 py-1">
              <Image src={Logout} alt="Edit" width={20} height={20} />
              <form action="/auth/signout" method="post">
                <button className="w-full">Logout</button>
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
  );
}
