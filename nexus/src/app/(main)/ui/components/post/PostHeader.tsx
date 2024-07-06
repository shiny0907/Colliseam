"use client";
import Image from "next/image";
import Link from "next/link";
import { headerData } from "./types";
import TimeAgo from "react-timeago";
import { Tooltip } from "@nextui-org/react";

import { BiDotsHorizontalRounded } from "react-icons/bi";

export default function PostHeader({ username, href = "", tags, time, profilePicture }: headerData) {
  return (
    <header className="flex justify-between">
      <Tooltip
        delay={300}
        closeDelay={0}
        placement="bottom-start"
        content={
          <div className="-ml-4 rounded-xl bg-blackLight px-4 py-2 text-white">
            <h1 className="text-md font-bold">Custom Content</h1>
            <h2 className="text-sm">This is a custom tooltip content</h2>
          </div>
        }
      >
        <div className="flex items-center">
          <Image src={profilePicture} alt="UserProfile" width={300} height={300} className="size-12 rounded-full" />
          <div className="ml-3 flex flex-col">
            <div className="flex items-center">
              <Link href={href} className="text-base font-bold leading-tight hover:underline">
                {username}
              </Link>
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
      </Tooltip>

      <button className="flex h-9 w-9 -translate-y-2 items-center justify-center self-start rounded-full duration-200 hover:bg-blackLight">
        <BiDotsHorizontalRounded className="h-[20px] w-[20px] opacity-70" />
      </button>
    </header>
  );
}
