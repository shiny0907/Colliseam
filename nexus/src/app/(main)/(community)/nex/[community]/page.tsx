import React from "react";
import { createClient } from "@/utils/supabase/server";
import CommmunityClient from "./communityClient";

export default async function CommunityPage({ params }: { params: { community: string } }) {
  const supabase = createClient();
  const communityInfo = {
    id: "",
    owner: "",
    name: "",
    description: "",
    iconUrl: "",
    bannerUrl: "",
    memberIDs: [],
    postIDs: [],
    website: "",
    connections: {},
    dateCreated: "",
    moderators: Array<{ username: string | null; avatarUrl: string }>(),
  };

  const { data, error } = await supabase.from("communities").select("*").ilike("name", params.community.replaceAll("-", " ")).single();
  if (error) {
    console.log("Error getting community data: " + error.message);
  } else {
    communityInfo.id = data?.id;
    communityInfo.owner = data?.owner;
    communityInfo.name = data?.name;
    communityInfo.description = data?.description;
    communityInfo.memberIDs = data?.list_members;
    communityInfo.postIDs = data?.list_posts;
    communityInfo.iconUrl = `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/community_icon/${data?.icon_image}`;
    communityInfo.bannerUrl = data?.banner;
    communityInfo.website = data?.website;
    communityInfo.connections = data?.connections;
    communityInfo.dateCreated = data?.created_at;

    const moderators = data?.list_moderators;
    for (let i = 0; i < moderators.length; i++) {
      const moderator = moderators[i];
      const { data, error } = await supabase.from("profiles").select("username, avatar_url").eq("id", moderator).single();
      if (error) {
        console.log("Error getting moderator data: " + error.message);
      } else {
        communityInfo.moderators.push({
          username: data?.username,
          avatarUrl: `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${data?.avatar_url}`,
        });
      }
    }
  }

  // const posts = [];
  // for (const postID of communityInfo.postIDs) {
  //   const { data, error } = await supabase.from("posts").select("*").eq("id", postID).single();
  //   if (error) {
  //     console.log("Error getting post data: " + error.message);
  //   } else {
  //     posts.push(data);
  //   }
  // }

  return (
    <div className="py-4 px-4 md:px-8 flex flex-col gap-4 w-full mx-auto max-w-[1000px]">
      <CommmunityClient {...communityInfo} />
    </div>
  );
}
