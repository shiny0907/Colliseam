import BannerBackground from "./components/bannerBackground";
import AboutCard from "./components/aboutCard";
import type { headerData, footerData, bodyData } from "@/app/(main)/ui/components/post/types";
import pfp from "./components/images/profilePicture.png";
import img1 from "./components/images/1img.png";
import img2 from "./components/images/2img.png";
import img3 from "./components/images/3img.png";
import img4 from "./components/images/4img.png";
import img5 from "./components/images/5img.png";
import { BiCaretDown } from "react-icons/bi";

import { createClient } from "@/utils/supabase/server";

export default async function CommunityPage({ params }: { params: { community: string } }) {
  const discord = "https://www.searchenginejournal.com/wp-content/uploads/2022/06/image-search-1600-x-840-px-62c6dc4ff1eee-sej.png";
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
    images: [img1, img2, img4, img5, img5],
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
      <section className="w-full rounded-2xl h-72 flex flex-col">
        <BannerBackground avatarUrl={communityInfo.iconUrl} bannerUrl={communityInfo.bannerUrl} communityName={communityInfo.name} />
        <div className="bg-componentBackground w-full h-[22.5%] px-4 py-2 flex items-center rounded-b-2xl">
          <div className="w-2/3 h-full flex items-center gap-4 pr-4">
            <details className="dropdown">
              <summary className="text-textColor font-semibold text-lg m-1 list-none leading-none cursor-pointer">
                Recent{" "}
                <svg className="inline" width="15" height="8" viewBox="0 0 15 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 1L7.50106 6.954L14 1" stroke="#1E1E1E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </summary>
              <ul className="dropdown-menu text-textColor bg-componentBackground rounded-2xl absolute w-full p-2 border border-borderColor">
                <li className="dropdown-item">Recent</li>
                <li className="dropdown-item">Top</li>
                <li className="dropdown-item">New</li>
              </ul>
            </details>
            <input
              type="text"
              placeholder="Search"
              className="flex-grow h-8 bg-gray text-textColor border border-borderColor rounded-full px-4 ml-2"
            />
            <button className="text-textColor font-semibold leading-0 text-lg">
              <svg className="inline mr-1" height="12" viewBox="0 0 18 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3.4 5.8H14.2M1 1H16.6M7 10.6H10.6" stroke="#222124" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Filter
            </button>
          </div>
          <div className="flex ml-auto">
            <button className="text-textColor font-bold text-sm rounded-full px-4 py-2 mr-2 border-black border">Create Post</button>
            <button className="text-textColor font-bold text-sm rounded-full px-4 py-2 border-black border">Joined</button>
          </div>
        </div>
      </section>
      <section className="flex gap-4">
        <div className="w-2/3 bg-componentBackground rounded-2xl"></div>
        <AboutCard
          avatarUrl={communityInfo.iconUrl}
          name={communityInfo.name}
          description={communityInfo.description}
          numMembers={communityInfo.memberIDs.length}
          numOnlineMembers={3}
          website={communityInfo.website}
          connections={communityInfo.connections}
          dateCreated={communityInfo.dateCreated}
          moderators={communityInfo.moderators}
        />
      </section>
    </div>
  );
}
