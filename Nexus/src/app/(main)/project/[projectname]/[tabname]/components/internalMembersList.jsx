"use client";
import { createClient } from "@/utils/supabase/client";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { BiChevronDown } from "react-icons/bi";

export default function MembersList() {
  const supabase = createClient();

  let pathname = usePathname();
  console.log("Pathname: " + pathname);
  let projectName = pathname.split("/")[2];

  const [usernameAvatarUrl, setUsernameAvatarUrl] = useState([]);

  const fetchAvatarUrls = async (list_members) => {
    const urls = [];
    for (const userID of list_members) {
      try {
        const { data, error } = await supabase.from("profiles").select("avatar_url").eq("id", userID).single();

        if (error) throw error;

        if (data?.avatar_url) {
          urls.push(data.avatar_url);
        }
      } catch (error) {
        console.error(error);
      }
    }
    return urls;
  };

  const pairUsernamesWithAvatars = (usernames, avatars) => {
    const pairedData = usernames.map((username, index) => ({
      username,
      avatarUrl: avatars[index] || null, // Handle case where avatar might not exist
    }));
    setUsernameAvatarUrl(pairedData);
  };

  const getMembers = async () => {
    try {
      const { data: project, error } = await supabase.from("projects").select("list_members").eq("name", projectName).single();
      if (error) {
        console.error(error);
        throw error;
      }
      // console.log(project);

      let avatarUrls = await fetchAvatarUrls(project.list_members);
      // setAvatars(avatarUrls);

      const fetchUsernames = async (list_members) => {
        const usernames = [];
        for (const userID of list_members) {
          const { data: profileData, error: profileError } = await supabase.from("profiles").select("username").eq("id", userID).single();
          if (profileError) throw profileError;
          if (profileData?.username) {
            usernames.push(profileData.username);
          }
        }
        return usernames;
      };
      const usernames = await fetchUsernames(project.list_members);
      // setUsernames(usernames);

      // Pair usernames with avatars
      pairUsernamesWithAvatars(usernames, avatarUrls);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getMembers();
  }, [projectName]);

  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <>
      <h1 className="flex items-center gap-2 text-xl font-bold">
        Active Members
        <BiChevronDown
          onClick={() => setIsExpanded((prev) => !prev)}
          className={`cursor-pointer text-2xl duration-200 ${isExpanded ? "" : "rotate-180"}`}
        />
      </h1>
      <div className={`flex w-full flex-col gap-2 overflow-hidden duration-200 ${!isExpanded ? "h-0 opacity-0" : "mt-5 h-max opacity-100"}`}>
        {usernameAvatarUrl.map(({ username, avatarUrl }, index) => (
          <div key={index} className="flex items-center space-x-3">
            {avatarUrl && (
              <Image
                width={`40`}
                height={`40`}
                className="size-10 rounded-full"
                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarUrl}`}
              />
            )}
            <Link href={`/profile/${username}`} className="text-base font-semibold">
              {username} {index == 0 && "- Owner"}
            </Link>
          </div>
        ))}
        {usernameAvatarUrl.map(({ username, avatarUrl }, index) => (
          <div key={index} className="flex items-center space-x-3">
            {avatarUrl && (
              <Image
                width={`40`}
                height={`40`}
                className="size-10 rounded-full"
                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarUrl}`}
              />
            )}
            <Link href={`/profile/${username}`} className="text-base font-semibold">
              {username} {index == 0 && "- Owner"}
            </Link>
          </div>
        ))}
      </div>
    </>
  );
}
