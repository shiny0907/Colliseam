"use client";
import Image from "next/image";
import { headerData } from "./types";
import TimeAgo from 'react-timeago'

// import {BiDotsHorizontalRounded } from "react-icons/bi";

export default function PostHeader({ username, tags, time, profilePicture }: headerData) {
  return (
    <div className="flex flex-row justify-between w-full">
      <div className="flex flex-row">
        <Image src={profilePicture} alt="..." width={300} height={300} className="rounded-full size-10 self-center" />
        <div className="flex flex-col ml-3">
          <div className="flex flex-row">
            <h3 className="text-lg font-bold text-black">{username}</h3>
            <ol className="flex flox-row  items-center">
              {tags.map((tagName, tagIndex) => {
                return (
                  <li key={tagIndex} className="px-2 py-1 ml-3 bg-gray font-medium rounded-full text-black text-xs">
                    {tagName}
                  </li>
                );
              })}
            </ol>
          </div>
          <time className="text-xs font-semibold text-[#1e1e1e]/50">
            <TimeAgo date={time}/>
          </time>
        </div>
      </div>
      <button className="self-start">
        <svg
          className="hover:bg-[#000000]/15 rounded-full p-1 size-7"
          width="20px"
          height="20px"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M7.1999 12.0001C7.1999 13.3256 6.12539 14.4001 4.7999 14.4001C3.47442 14.4001 2.3999 13.3256 2.3999 12.0001C2.3999 10.6746 3.47442 9.6001 4.7999 9.6001C6.12539 9.6001 7.1999 10.6746 7.1999 12.0001Z"
            fill="#1E1E1E"
          />
          <path
            d="M14.3999 12.0001C14.3999 13.3256 13.3254 14.4001 11.9999 14.4001C10.6744 14.4001 9.5999 13.3256 9.5999 12.0001C9.5999 10.6746 10.6744 9.6001 11.9999 9.6001C13.3254 9.6001 14.3999 10.6746 14.3999 12.0001Z"
            fill="#1E1E1E"
          />
          <path
            d="M21.5999 12.0001C21.5999 13.3256 20.5254 14.4001 19.1999 14.4001C17.8744 14.4001 16.7999 13.3256 16.7999 12.0001C16.7999 10.6746 17.8744 9.6001 19.1999 9.6001C20.5254 9.6001 21.5999 10.6746 21.5999 12.0001Z"
            fill="#1E1E1E"
          />
        </svg>
      </button>
    </div>
  );
}
