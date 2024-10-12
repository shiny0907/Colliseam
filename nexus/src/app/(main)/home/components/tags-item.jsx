"use client";
import Link from "next/link";
import { useState } from "react";

export default function TagItem({ name, slug, numPosts }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="mr-1.5 flex w-full items-center justify-between rounded-xl px-3 py-3 text-white hover:bg-blackLight">
      <Link href={`/tag/${slug}`} className="flex flex-grow flex-col justify-center font-semibold">
        <span className="text-base">{name}</span>
        <span className="text-xs font-medium opacity-75">{numPosts} posts</span>
      </Link>
      <button
        className={`min-w-[100px] rounded-full border py-2 text-sm font-bold ${isHovered ? "hover:border-danger/50 hover:text-danger" : "border-white/50"}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {isHovered ? "Unfollow" : "Following"}
      </button>
    </div>
  );
}
