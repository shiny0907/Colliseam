"use client";
import Image from "next/image";
import Link from "next/link";
import { headerData } from "./types";
import TimeAgo from "react-timeago";
import LinesEllipsis from "react-lines-ellipsis";
import { Tooltip } from "@nextui-org/react";
import { BiDotsHorizontalRounded } from "react-icons/bi";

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
        <Image src={profilePicture} alt="UserProfile" width={300} height={300} className="size-12 rounded-full" />
        <div className="ml-2 flex flex-col">
          <div className="flex items-center">
            <Tooltip
              delay={800}
              closeDelay={200}
              placement="bottom-start"
              content={
                // Mini Profile Popup
                <main className="w-96 rounded-xl border-2 border-blackLight bg-black p-4 text-white shadow-2xl">
                  <nav className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Image src={profilePicture} alt="UserProfile" width={300} height={300} className="size-12 rounded-full" />
                      <div className="flex flex-col gap-1">
                        <Link href={href} className="text-base font-bold leading-tight">
                          {displayName}
                        </Link>
                        <Link href={href} className="text-sm leading-tight opacity-50">
                          @{username}
                        </Link>
                      </div>
                    </div>

                    <div className="flex gap-1">
                      <BiDotsHorizontalRounded className="size-9 rounded-full border-2 border-blackLight p-2" />
                      <BiDotsHorizontalRounded className="size-9 rounded-full border-2 border-blackLight p-2" />
                    </div>
                  </nav>

                  <div className="mt-3">
                    <h1 className="textbase font-bold leading-snug">{userTitle}</h1>
                    <h2 className="text-sm font-semibold opacity-75">{userSubtitle}</h2>

                    <p className="mt-3 text-sm font-medium">
                      <LinesEllipsis text={userBio} maxLine="3" ellipsis="..." trimRight basedOn="letters" />
                    </p>

                    <ol className="mt-3 flex flex-wrap items-center gap-2">
                      {userSkills.map((tagName, i) => {
                        return (
                          <li key={i} className="rounded-full bg-blackLight px-2 py-1 text-sm">
                            {tagName}
                          </li>
                        );
                      })}
                    </ol>

                    <div className="mt-3 flex items-center gap-2">
                      <p className="text-sm">
                        <strong>{userFollowers}</strong> Followers
                      </p>
                      <p className="text-sm">
                        <strong>{userFollowing}</strong> Following
                      </p>
                      <p className="ml-auto text-sm">
                        <strong>{userPoints}</strong> points
                      </p>
                    </div>
                  </div>
                </main>
              }
            >
              <Link href={href} className="text-base font-bold leading-tight hover:underline">
                {displayName}
              </Link>
            </Tooltip>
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
              tags.length === 0 && <li className="mt-1 rounded-full bg-blackLight px-2 py-1 text-xs">No tags</li>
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
