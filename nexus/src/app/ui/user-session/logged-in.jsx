'use client'
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import { Suspense } from "react";

import AvatarPic from "@/app/accounts/settings/components/AvatarPic";

const supabase = createClient();

export default function LoggedIn({user, uid}) {
  const [userInfo, setUserInfo] = useState({
    avatarUrl: "",
    username: "",
    userId: "",
  });

  const getUserInfo = async () => {
    try {
      const { data, error, status } = await supabase
        .from('profiles')
        .select('username, avatar_url')
        .eq('id', user?.id)
        .single();

      if (error && status !== 406) {
        throw error;
      }

      if (data) {
        setUserInfo({
          avatarUrl: data?.avatar_url,
          username: data?.username,
          userId: user?.id,
        });
        console.log("User ID is: " + user?.id);
      }
    } catch (error) {
      console.log("Error loading user data! " + error.message);
    }
  };

  useEffect(() => {
    getUserInfo();
  }, []);

  return (
    <Suspense fallback={
      <>
        <div className="h-svh flex items-center justify-center">
          <span className="loading loading-spinner text-neutral"></span>
        </div>
      </>
    }>
      <div className="flex-none" >
        <div className="dropdown dropdown-end">
          <div tabIndex={0} role="button" className=" flex items-center ">
            <div className="w-12 rounded-full">
              <AvatarPic
                uid={uid ?? null}
                url={"/" + userInfo.avatarUrl ?? "https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg"}
                size={49}
              />
            </div>
          </div>
          <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52">
            <li>
              <Link href="/home">Home</Link>
            </li>
            <li>
              <Link href={userInfo.username !== null ? `/profile/${userInfo.username}` : `/nouser`} className="justify-between">
                Profile
                <span className="badge">New</span>
              </Link>
            </li>
            <li>
              <Link href="settings">Overview</Link>
            </li>
            <li>
              <Link href="settings">Your Courses</Link>
            </li>
            <li>
              <Link href="settings">Notifications</Link>
            </li>
            <li>
              <Link href="/accounts/settings">Settings</Link>
            </li>
            {/* <form action="/auth/logout" method="post"> */}
            <form action="/auth/signout" method="post">
              <li>
                <button>Sign Out</button>
              </li>
            </form>
            {/* <li><button href="">Logout</button></li> */}
          </ul>
        </div>
      </div>
    </Suspense>
    
  );
}
