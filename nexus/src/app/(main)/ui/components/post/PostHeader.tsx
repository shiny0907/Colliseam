"use client";
import Image from "next/image";
import Link from "next/link";
import { headerData } from "./types";
import TimeAgo from "react-timeago";
import CustomTooltip from "../CustomTooltip";
import { BiDotsHorizontalRounded } from "react-icons/bi";
import { Dropdown, DropdownMenu, DropdownTrigger, DropdownItem } from "@nextui-org/react";
import { Share, Edit, Unhappy, Copy, Delete, Report } from "@/app/(main)/ui/components/postIcons";

export default function PostHeader({
  isSelf,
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

      <Dropdown placement="bottom-end" shouldBlockScroll={false}>
        <DropdownTrigger>
          <button className="flex h-9 w-9 -translate-y-2 items-center justify-center self-start rounded-full duration-200 hover:bg-blackLight">
            <BiDotsHorizontalRounded className="h-[20px] w-[20px] opacity-70" />
          </button>
        </DropdownTrigger>
        <DropdownMenu
          itemClasses={{
            base: "rounded-xl hover:bg-blackLight text-white",
            title: "text-sm font-semibold flex gap-1.5 items-center",
          }}
          classNames={{
            list: "bg-black border border-blackLight rounded-xl overflow-hidden p-2",
          }}
        >
          <DropdownItem>
            <Share />
            Share
          </DropdownItem>
          {isSelf ? (
            <DropdownItem>
              <Edit />
              Edit
            </DropdownItem>
          ) : (
            <DropdownItem>
              <Unhappy />
              See Less of This
            </DropdownItem>
          )}
          <DropdownItem>
            <Copy />
            Copy Link
          </DropdownItem>
          {isSelf ? (
            <DropdownItem className="text-red-700">
              <Delete />
              Delete
            </DropdownItem>
          ) : (
            <DropdownItem className="text-red-700">
              <Report />
              Report
            </DropdownItem>
          )}
        </DropdownMenu>
      </Dropdown>
    </header>
  );
}
