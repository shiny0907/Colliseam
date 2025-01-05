"use client";
import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import Image from "next/image";
export default function ConvertUserInfo({ user_id, username, getNameOnly, getOccupation, getFollowers, getFollowing, imageSize, className }) {
  const supabase = createClient();
  const [user, setUser] = useState(null);
  const [numFollowers, setNumFollowers] = useState(0);
  const [numFollowing, setNumFollowing] = useState(0);
  // console.log('Convert user info: ', user_id, username, getNameOnly, className);
  const getUser = async () => {
    try {
      if (user_id) {
        const { data: profileData, error: profileError } = await supabase.from("profiles").select("*").eq("id", user_id);
        if (profileError) throw profileError;
        setUser(profileData[0]);

        const { data: followerData, error: followerError } = await supabase.from("user_follows").select("*").eq("followed_id", user_id);
        if (followerError) throw followerError;

        const { data: followingData, error: followingError } = await supabase.from("user_follows").select("*").eq("follower_id", user_id);
        if (followingError) throw followingError;

        setNumFollowers(followerData.length);
        setNumFollowing(followingData.length);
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
      {user_id && user && !getNameOnly && !getOccupation && !getFollowers && !getFollowing && (
        <Image
          src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${user.avatar_url}`}
          alt={user.username || user.avatar_url}
          width={imageSize ? Math.abs(imageSize - 40) : 40}
          height={imageSize ? Math.abs(imageSize - 40) : 40}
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

      {user_id && user && getOccupation && <div className={`${className} text-white`}>{user.aboutme["title"]}</div>}

      {user_id && user && getFollowers && <div className={`${className} text-white`}>{numFollowers}</div>}

      {user_id && user && getFollowing && <div className={`${className} text-white`}>{numFollowing}</div>}
    </>
  );
}
