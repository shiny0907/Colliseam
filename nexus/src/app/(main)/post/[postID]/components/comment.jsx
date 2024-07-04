"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function Comment({ comment }) {
  const [replying, setReplying] = useState(false);

  return (
    <div className="flex flex-col py-2">
      <div className="flex items-center">
        <Image src={comment.authorAvatar} alt="User avatar" width={32} height={32} className="rounded-full" />
        <div className="ml-2 flex flex-col">
          <Link href={`/user/${comment.authorName}`} className="text-sm font-bold">
            {comment.authorFullName}
          </Link>
          <p className="text-gray-500 text-xs">{comment.voteStat} points</p>
        </div>
      </div>
      <p className="text-sm">{comment.content}</p>
      <div className="flex items-center">
        <button className="text-gray-500 text-xs" onClick={() => setReplying(!replying)}>
          Reply
        </button>
        <button className="text-gray-500 ml-2 text-xs">Upvote</button>
        <button className="text-gray-500 ml-2 text-xs">Downvote</button>
      </div>
      {replying && (
        <div className="flex flex-col py-2">
          <textarea className="border-gray-300 rounded-md border p-2" placeholder="Write a reply..." />
          <button className="mt-2 rounded-md bg-blue-500 p-2 text-white">Submit</button>
        </div>
      )}
    </div>
  );
}
