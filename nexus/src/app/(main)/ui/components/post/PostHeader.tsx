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
        <Image src={profilePicture} alt="UserProfile" width={300} height={300} className="rounded-full size-12" />
        <div className="flex flex-col ml-3">
          <div className="flex items-center ">
            <Link href={href} className="text-base font-bold leading-tight">
              {username}
            </Link>
            <time className="text-xs opacity-75 ml-2">
              <TimeAgo date={time} />
            </time>
          </div>
          <ol className="flex items-center gap-1">
            {tags.map((tagName, i) => {
              return (
                <li key={i} className="px-2 py-1 mt-1 bg-blackLight rounded-full text-xs">
                  {tagName}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <button className="hover:bg-blackLight rounded-full h-9 w-9 flex self-start items-center justify-center duration-200 -translate-y-2">
        <BiDotsHorizontalRounded className="w-[20px] h-[20px] opacity-70" />
      </button>
    </header>
  );
}
