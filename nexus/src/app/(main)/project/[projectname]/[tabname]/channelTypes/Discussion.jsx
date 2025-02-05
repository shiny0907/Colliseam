import styles from "@/app/ui/styles.module.css";
import Link from "next/link";

import defaultPic from "../../../../../../../public/images/default-jobs.jpg";
import CreateDiscussionButton from "@/app/(main)/project/[projectname]/[tabname]/components/CreateDiscussionButton";
import { createClient } from "@/utils/supabase/server";
import { OpenMemberListIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons";
import { BiSearch } from "react-icons/bi";
import { FaChevronDown } from "react-icons/fa6";

import { Avatar } from "@nextui-org/react";

import { usersInDiscussionAvatarUrls } from "@/utils/processes/discussionFunctions";
import { formatDistanceToNow } from "date-fns";

// function formatToDistanceNow(date) {
//   try {
//       return formatDistanceToNow(new Date(date), { addSuffix: true });
//   } catch (error) {
//       console.error('Error formatting date:', error);
//       return 'Invalid date';
//   }
// }

export default async function DiscussionBoard({ categoryID }) {
  console.log("Channel ID:", categoryID);
  let defaultUrl =
    "https://64.media.tumblr.com/f62a7f0ac3354825b00c51b164d03404/bd9fd777d224e7d6-67/s640x960/3880c033c1ca7b035a43b1d25fda7ff1cc29fbe0.pnj";

  const supabase = createClient();

  console.log("Fetching discussions with categoryID:", categoryID);

  // First, let's check what's in the discussions table
  const { data: allDiscussions, error: allError } = await supabase.from("project_discussions").select("*").limit(1);

  console.log("Sample discussion data:", allDiscussions);
  console.log("Querying with categoryID:", categoryID);

  // const { data: discussionsInfo, error: discussionsInfo } = await supabase.from("project_discussions").select("*").eq("id", categoryID);
  // console.log("Channel info", channelInfo);

  // Now try the actual query
  const { data: discussions, error } = await supabase
    .from("project_discussions")
    .select(
      "*, projects!project_discussions_project_id_fkey(*), project_channels!project_discussions_channel_parent_fkey(*), project_categories!project_discussions_category_parent_fkey(*), profiles!project_discussions_creator_id_fkey(*)",
    )
    .eq("category_parent", Number(categoryID)); // Convert to number since category.id is numeric

  if (error) {
    console.error("Error getting discussions:", error.message);
    return <div className="text-white">Error loading discussions</div>;
  }

  // console.log("Discussions:", discussions);

  if (!discussions || discussions.length === 0) {
    return <p className="text-white">No discussions found for this channel</p>;
  }

  // const avatarUrls = await usersInDiscussionAvatarUrls(channelID);
  console.log("Discussions:", discussions);

  return (
    <>
      <div className="flex h-screen flex-col">
        <nav className="flex justify-between border-b border-white/10 px-5 py-[1.247rem] text-white">
          <h1 className="text-lg font-bold">Discussion</h1>
          <button>
            <OpenMemberListIcon size={25} />
          </button>
        </nav>

        <div className="flex">
          <main style={{ height: "calc(100vh - 70px)" }} className={`relative flex-1 overflow-y-auto px-5 text-white ${styles.scroll}`}>
            <nav className="flex items-center gap-5 py-5">
              <button className="flex items-center gap-2 rounded-full border border-white/75 px-4 py-2 text-sm hover:bg-blackLight">
                Latest
                <FaChevronDown />
              </button>

              <label
                htmlFor="search"
                className="group mx-auto flex flex-1 cursor-text items-center justify-center rounded-full border border-blackLight bg-blackLight pl-2.5 text-white duration-300 focus-within:border-white/50"
              >
                <BiSearch className="text-xl text-white/50 duration-300 group-focus-within:text-white" />
                <input type="text" name="search" id="search" className="flex-1 bg-transparent py-2 pl-2.5 outline-none placeholder:text-white/50" />
                <CreateDiscussionButton />
              </label>
              {/* <CreateDiscussionButton prjName={prjName} category={category} chName={chName} /> */}
            </nav>

            {/* Discussions */}
            <div className="flex flex-col gap-y-5">
              {/* {discussions.length > 0 ? (
                  <> */}
              {discussions?.map((discussion, index) => (
                <Link
                  key={index}
                  href={`/project/${discussion.projects.name}/${discussion.project_categories.category_name.replace(/\s+/g, "_")}/${discussion.project_channels.channel_name.replace(/\s+/g, "_")}/${discussion.discussion_name.replace(/\s+/g, "_")}?type=discussion&id=${btoa(discussion.chat_relation)}`}
                >
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-lg border border-blackLight p-5 transition-colors duration-100 ease-in-out hover:cursor-pointer hover:bg-white/15"
                  >
                    <div className="flex gap-5">
                      <Avatar
                        src={
                          `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${discussion.profiles.avatar_url}` || defaultPic
                        }
                        alt="avatar"
                        // width={16}
                        // height={16}
                        className="size-16 h-16 w-16 rounded-full bg-blackLight"
                      />
                      <div className="pr-5">
                        <h1 className="text-2xl font-medium">{discussion.discussion_name}</h1>
                        <h2 className="text-xs text-white/75">
                          {discussion.profiles.username} | created {formatDistanceToNow(new Date(discussion.created_at), { addSuffix: true })}
                        </h2>
                        <p className="mt-2 text-sm text-white/75">{discussion.description}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 text-white/75">
                      {/* <AvatarGroup className="AvatarGroup pointer-events-none" max={4}>
                        {avatarUrls.slice(0, 3).map((url, index) => (
                          <Avatar key={index} src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${url}`} />
                        ))}
                      </AvatarGroup> */}
                      <h1 className="w-max">15 messages</h1>
                    </div>
                  </div>
                </Link>
              ))}
              {/* </>
                ): (
                    <>
                    <p>No discussions found</p>
                    </>
                )} */}
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
