'use client'
import {createClient} from '@/utils/supabase/client'
import AvatarPic from "@/app/accounts/settings/components/AvatarPic";

import { useEffect, useState } from 'react';

const supabase = createClient();

export default function LeftPnlPFP(uid, avatar_urll) {
    
  const [userInfo, setUserInfo] = useState({
    avatarUrl: "",
    username: "",
    userId: "",
  });

  const getUserInfo = async () => {
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      const { data, error } = await supabase.from("profiles").select("username, avatar_url").eq("id", userData?.user?.id).single();

      if (error || userError) {
        throw error;
      }

      if (data) {
        setUserInfo({
          avatarUrl: data?.avatar_url,
          username: data?.username,
          userId: userData?.user?.id,
        });
        console.log("Avatar URL is: " + data?.avatar_url);
      }
    } catch (error) {
      console.log("Error loading user data! " + error.message);
    }
  };

  useEffect(() => {
    getUserInfo();
  }, []);

  return (
    <div className="flex flex-col bg-[#fff]">
      <div className="w-full bg-red-400 flex justify-start ml-auto ">
        <AvatarPic
          uid={uid ?? null}
          url={"/" + avatar_urll ?? "https://daisyui.com/images/stock/photo-1534528741775-53994a69daeb.jpg"}
          size={49}
        />
        
      </div>
    </div>

  );
}