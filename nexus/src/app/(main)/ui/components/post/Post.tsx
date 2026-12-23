"use client";
// Explore and project feed posts, shown with the design system's PostCard.
import type { headerData, footerData, bodyData } from "./types";
import PostCard from "@/ui/ds/PostCard";

export default function Post({
  headerData,
  footerData,
  bodyData,
  styleOverrides,
}: {
  headerData: headerData;
  footerData: footerData;
  bodyData: bodyData;
  styleOverrides?: string;
}) {
  return (
    <PostCard
      className={styleOverrides}
      post={{
        id: String(footerData.postID),
        title: bodyData.title,
        body: bodyData.content,
        images: (bodyData.images || []).map((img) => (/^https?:/.test(img) ? img : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/posts/${footerData.postID}/${img}`)),
        createdAt: headerData.time,
        type: headerData.type,
        tags: headerData.tags,
        author: { username: headerData.username, fullName: headerData.displayName, avatar: String(headerData.profilePicture) },
        likeCount: footerData.voteStat,
        commentCount: Number(footerData.numberOfComments) || 0,
        liked: footerData.initialUpvote,
        bookmarked: footerData.initialFavorite,
      }}
    />
  );
}
