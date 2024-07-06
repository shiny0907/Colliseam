"use client";
import Image from "next/image";
import Link from "next/link";
import { headerData } from "./types";
import TimeAgo from "react-timeago";

import { BiDotsHorizontalRounded } from "react-icons/bi";

export default function PostHeader({ username, href = "", tags, time, profilePicture }: headerData) {
  return (
    <header className="flex justify-between">
      <div className="flex items-center">
        <Image src={profilePicture} alt="UserProfile" width={300} height={300} className="size-12 rounded-full" />
        <div className="ml-3 flex flex-col">
          <div className="flex items-center">
            <Link href={href} className="text-base font-bold leading-tight">
              {username}
            </Link>
            <time className="ml-2 text-xs opacity-75">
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
