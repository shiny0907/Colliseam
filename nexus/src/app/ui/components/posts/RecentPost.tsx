"use client";

import Image from "next/image";
import { PostContentType } from "@/types/post";
import TimeAgo from "react-timeago";
import Tag from "@/app/ui/components/posts/Tag";

export default function RecentPost({ post }: { post: PostContentType }) {
  return (
    <div className="flex w-full items-center justify-between rounded-3xl border border-blackLighter bg-blackLight p-4">
      <div className="flex items-center">
        <div className="flex items-center">
          <Image
            // @ts-expect-error
            src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${post.author?.avatar_url}`}
            // @ts-expect-error
            alt={`Post by ${post.author?.username}`}
            width={100}
            height={100}
            className="size-14 rounded-full"
          />
          <div className="flex w-full flex-col">
            <h1 className="text-xl font-bold text-white">
              {/* @ts-expect-error */}
              {post.author?.username}{" "}
              <span className="text-xs font-medium opacity-75">
                <time className="text-xs font-medium opacity-75">
                  <TimeAgo minPeriod={5} date={post.created_at} />
                </time>
              </span>
            </h1>
            {/* Insert tag */}
            <div className="flex items-center">
              {post.flairs?.map((tag) => <Tag key={tag} backgroundColor={"primary"} textColor="white" name={tag} />)}
            </div>
          </div>
        </div>
        <div></div>
      </div>
    </div>
  );
}
