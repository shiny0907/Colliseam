import Post from "@/app/(main)/ui/components/post/Post";
import type { headerData, footerData, bodyData } from "@/app/(main)/ui/components/post/types";
import pfp from "./components/images/profilePicture.png";
import img1 from "./components/images/1img.png";
import img2 from "./components/images/2img.png";
import img3 from "./components/images/3img.png";
import img4 from "./components/images/4img.png";
import img5 from "./components/images/5img.png";

import { createClient } from "@/utils/supabase/server";

export default async function CommunityPage({ params }: { params: { community: string } }) {
  const discord =
    "https://media.discordapp.net/attachments/1238446257861693531/1247669479849070653/image.png?ex=6660de40&is=665f8cc0&hm=530374db2a191fb16affc35f63e829ad55f15fde680ab3b54450988bcf7b5e75&=&format=webp&quality=lossless&width=960&height=506";
  const discord2 =
    "https://cdn.discordapp.com/attachments/747991640542806017/1247704860724564018/IMG_3844.png?ex=6660ff34&is=665fadb4&hm=f59a5857ca8446bf3d4caa9eed381fad4877a5ee074ce9835c9c98ee80d13cfe&";
  const headerData1: headerData = {
    username: "Life",
    tags: ["Art", "AI", "No jobs"],
    time: "3 mins ago",
    profilePicture: pfp,
  };
  const footerData1: footerData = {
    voteStat: "3.4k",
    initialUpvote: true,
    initialDownvote: false,
    initialFavorite: true,
    numberOfComments: "3.4k",
    numberOfViews: "31k",
  };
  const bodyData1: bodyData = {
    title: "Best AI works I have ever seen",
    content: "",
    images: [img2, img1, img3],
    isQuestion: false,
  };

  const headerData2: headerData = {
    username: "Life",
    tags: ["Question", "Tailwind"],
    time: "6 mins ago",
    profilePicture: pfp,
  };
  const footerData2: footerData = {
    voteStat: "3.4k",
    initialUpvote: false,
    initialDownvote: true,
    initialFavorite: false,
    numberOfComments: "3.4k",
    numberOfViews: "31k",
  };
  const bodyData2: bodyData = {
    title: "Tailwind not working",
    content: "How to chnage the style of an element using tailwind? Is my computer broken I can't see shit",
    images: [],
    isQuestion: false,
  };

  const headerData3: headerData = {
    username: "Life",
    tags: ["Rizz", "sigma", "Ohio"],
    time: "10 mins ago",
    profilePicture: pfp,
  };
  const footerData3: footerData = {
    voteStat: "3.4k",
    initialUpvote: true,
    initialDownvote: false,
    initialFavorite: false,
    numberOfComments: "3.4k",
    numberOfViews: "31k",
  };
  const bodyData3: bodyData = {
    title: "How to rizz up this baddie",
    content: "",
    images: [img4],
    isQuestion: false,
  };

  const headerData4: headerData = {
    username: "Life",
    tags: ["Question", "React"],
    time: "1h ago",
    profilePicture: pfp,
  };
  const footerData4: footerData = {
    voteStat: "3.4k",
    initialUpvote: false,
    initialDownvote: false,
    initialFavorite: false,
    numberOfComments: "3.4k",
    numberOfViews: "31k",
  };
  const bodyData4: bodyData = {
    title: "Component not showing up",
    content: "I've tried multiple things but it doesn't seem to be working, can you help me?",
    images: [discord2],
    isQuestion: true,
  };

  const supabase = createClient();
  const communityInfo = {
    id: "",
    owner: "",
    name: "",
    description: "",
    memberIDs: [],
    postIDs: [],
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

  console.log("Community info: " + communityInfo);

  return (
    <div className="grid grid-cols-12 grid-rows-12">
      {/* Header */}
      <div className=""></div>
      {/* Posts */}
      <div className="row-start-3 row-span-12 col-start-3 col-end-8 rounded-xl pt-2 bg-[#FFFF]">
        <Post headerData={headerData1} bodyData={bodyData1} footerData={footerData1} />
        <Post headerData={headerData2} bodyData={bodyData2} footerData={footerData2} />
        <Post headerData={headerData3} bodyData={bodyData3} footerData={footerData3} />
        <Post headerData={headerData4} bodyData={bodyData4} footerData={footerData4} />
      </div>
      {/* Infobar */}
      <div className=""></div>
    </div>
  );
}
