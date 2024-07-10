"use client";
import Image from "next/image";
import Link from "next/link";
import { headerData } from "./types";
import TimeAgo from "react-timeago";
import { BiDotsHorizontalRounded } from "react-icons/bi";
import CustomTooltip from "../CustomTooltip";

export default function PostHeader({
  username,
  displayName,
  userTitle,
  userSubtitle,
  userBio,
  userFollowers,
  userFollowing,
  userSkills,
  userPoints,
  href = "",
  tags,
  time,
  profilePicture,
}: headerData) {
  return (
    <header className="flex justify-between">
      <div className="flex items-center">
        <CustomTooltip
          profilePicture={profilePicture}
          displayName={displayName}
          href={href}
          username={username}
          userTitle={userTitle}
          userSubtitle={userSubtitle}
          userBio={userBio}
          userFollowers={userFollowers}
          userFollowing={userFollowing}
          userPoints={userPoints}
          userSkills={userSkills}
        >
          <Image src={profilePicture} alt="UserProfile" width={300} height={300} className="size-12 rounded-full" />
        </CustomTooltip>

        <div className="ml-2 flex flex-col">
          <div className="flex items-center">
            <CustomTooltip
              profilePicture={profilePicture}
              displayName={displayName}
              href={href}
              username={username}
              userTitle={userTitle}
              userSubtitle={userSubtitle}
              userBio={userBio}
              userFollowers={userFollowers}
              userFollowing={userFollowing}
              userPoints={userPoints}
              userSkills={userSkills}
            >
              <Link href={href} className="text-base font-bold leading-tight">
                {displayName}
              </Link>
            </CustomTooltip>

            <time className="pointer-events-none ml-2 text-xs opacity-75">
              <TimeAgo date={time} />
            </time>
          </div>
          <ol className="flex items-center gap-1">
            {tags &&
              tags.map((tagName, i) => {
                return (
                  <li key={i} className="mt-1 rounded-full bg-blackLight px-2 py-1 text-xs">
                    {tagName}
                  </li>
                );
              })}
            {
              /* in case there are no tags */
              tags.length === 0 && <li className="mt-1 rounded-full bg-blackLight px-2 py-1 text-xs">General</li>
            }
          </ol>
        </div>
      </div>

      <button className="flex h-9 w-9 -translate-y-2 items-center justify-center self-start rounded-full duration-200 hover:bg-blackLight">
        <BiDotsHorizontalRounded className="h-[20px] w-[20px] opacity-70" />
      </button>
    </header>
  );
}
