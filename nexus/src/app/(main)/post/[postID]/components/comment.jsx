"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Upvote, Downvote, Stats, Bookmark } from "@/app/(main)/ui/components/postIcons";
import TimeAgo from "react-timeago";

export default function Comment({ comment }) {
  const [replying, setReplying] = useState(false);
  const [voteState, setVoteState] = useState(comment.userVote);
  const [bookmarkState, setBookmarkState] = useState(comment.bookmarkState);
  const [voteStat, setVoteStat] = useState(comment.voteStat);

  return (
    <div className="flex w-full gap-4 py-4">
      <div className="relative h-12 w-12">
        <Image src={comment.authorAvatar} layout="fill" className="rounded-full" />
      </div>
      <div className="flex flex-grow flex-col">
        <div className="mb-1.5 flex items-center gap-1">
          <Link href={`/profile/${comment.authorName}`} className="text-lg font-bold leading-none">
            {comment.authorFullName}
          </Link>
          <time className="ml-2 text-xs leading-none opacity-75">
            <TimeAgo date={comment.createdAt} />
          </time>
        </div>
        <p>{comment.content}</p>
        <div className="flex items-center">
          <button className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-blackLight">
            <Upvote upvoteState={voteState === "up"} />
          </button>
          <data value={comment.voteStat}>{voteStat}</data>
          <button className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-blackLight">
            <Downvote downvoteState={voteState === "down"} />
          </button>
          <div className="flex h-9 items-center justify-center rounded-full px-3 hover:bg-blackLight">
            <Stats />
            <span className="ml-1">{comment.childrenIDs.length}</span>
          </div>
          {/* <button onClick={() => setReplying(!replying)} className="ml-2 text-gray2">
            Reply
          </button> */}
          <button className="ml-auto flex h-9 w-9 items-center justify-center rounded-full hover:bg-blackLight">
            <Bookmark bookmarkState={bookmarkState} />
          </button>
        </div>
        {replying && (
          <div className="flex gap-2">
            <input type="text" placeholder="Write a reply..." className="border-gray-300 rounded-full border bg-black px-2 py-1 text-sm" />
            <button className="rounded-full bg-blackLight px-2 py-1 text-white">Submit</button>
          </div>
        )}
      </div>
    </div>
  );
}
