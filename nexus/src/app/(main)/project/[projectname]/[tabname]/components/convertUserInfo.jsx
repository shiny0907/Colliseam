"use client";
import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import Image from "next/image";
export default function ConvertUserInfo({ user_id, username, getNameOnly, imageSize, className }) {
  const supabase = createClient();
  const [user, setUser] = useState(null);
  // console.log('Convert user info: ', user_id, username, getNameOnly, className);
  const getUser = async () => {
    try {
      if (user_id) {
        const { data: profileData, error: profileError } = await supabase.from("profiles").select("*").eq("id", user_id);
        if (profileError) throw profileError;
        setUser(profileData[0]);
      } else if (username) {
        const { data: profileData, error: profileError } = await supabase.from("profiles").select("*").eq("username", username);
        if (profileError) throw profileError;
        setUser(profileData[0]);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getUser();
  }, []);

  return (
    <>
      {user_id && user && !getNameOnly && (
        <Image
          src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${user.avatar_url}`}
          alt={user.username || user.avatar_url}
          width={imageSize? Math.abs(imageSize - 40) : 40}
          height={imageSize? Math.abs(imageSize - 40) : 40}
          className={`${imageSize ? `size-${imageSize}` : `size-${10}`} rounded-full`}
        />
      )}
      {/* {user_id && user && getProfileOnly && (
        <Image
          src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${user.avatar_url}`}
          alt={user.username || user.avatar_url}
          width={40}
          height={40}
          className="size-10 rounded-full"
        />
      )} */}
      {user_id && user && getNameOnly && <div className={`${className} text-white`}>{user.username}</div>}
    </>
  );
}
