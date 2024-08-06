"use client";
import Link from "next/link";
import { useState } from "react";

export default function TagItem({ name, slug, numPosts }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="mr-1.5 flex w-full items-center justify-between rounded-2xl px-3 py-2 text-white hover:bg-blackLight">
      <Link href={`/tag/${slug}`} className="flex flex-grow flex-col justify-center font-semibold">
        <span className="text-base">{name}</span>
        <span className="text-xs font-medium opacity-75">{numPosts} posts</span>
      </Link>
      <button
        className={`rounded-full border border-white/50 px-4 py-2 text-sm font-bold ${isHovered ? "hover:bg-danger hover:border-danger" : ""}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {isHovered ? "Unfollow" : "Followed"}
      </button>
    </div>
  );
}
