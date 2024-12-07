// "use client";

// import { useState, useEffect } from "react";
import Image from "next/image";
import styles from "@/app/ui/styles.module.css";

import defaultPic from "../../../../../../../public/images/default-jobs.jpg";
import CreateDiscussionButton from "@/app/(main)/project/[projectname]/[tabname]/components/CreateDiscussionButton"
import { UserIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons";
import { BiSearch } from "react-icons/bi";
import { FaChevronDown } from "react-icons/fa6";

import { Avatar, AvatarGroup } from "@nextui-org/react";

import { getDiscussionTable, getAvatarUrlFormatted } from "@/utils/supabase/functions";

export default async function DiscussionBoard({ prjName, category, chName }) {
    console.log("Parameters",prjName, category, chName);
  let defaultUrl =
    "https://64.media.tumblr.com/f62a7f0ac3354825b00c51b164d03404/bd9fd777d224e7d6-67/s640x960/3880c033c1ca7b035a43b1d25fda7ff1cc29fbe0.pnj";

  // const { isOpen, onOpen, onOpenChange } = useDisclosure();

  // const [discussions, setDiscussions] = useState([]);
  let discussions = [];
  // const [creatorAvatar, setCreatorAvatar] = useState("");

  // const getDiscussions = async () => {
    try {
      // const discussionss = (await getDiscussionTable(prjName, category, chName)) || [];
      discussions.push(await getDiscussionTable(prjName, category, chName));
      // console.log("Fetched Discussions:", discussionss);
      console.log("Fetched Discussions:", discussions);

      // setDiscussions(discussionss);
      // discussions = discussionss;
      console.log("Discussions state:", discussions);
      console.log('Discussions length:', discussions.length);

      // if (discussions.length > 0) {
      //   const url = await getAvatarUrlFormatted(discussionss[0].createdBy);
      //   // setCreatorAvatar(url);
      // }
    } catch (error) {
      console.error("Error getting discussions:", error.message);
      discussions = [];
      // setDiscussions([]); // Fallback to an empty array on error
    }
  // };

  // await getDiscussions();

  // useEffect(() => {
  //   getDiscussions();
  //   // The empty dependency array ensures this runs only once
  // }, []);

  return (
    <>
      <div className="flex h-screen flex-col">
        <nav className="flex justify-between border-b border-white/10 px-5 py-[1.247rem] text-white">
          <h1 className="text-lg font-bold">Discussion</h1>
          <button>
            <UserIcon size={25} />
          </button>
        </nav>

        <div className="flex">
          <main
            style={{ height: "calc(100vh - 70px)" }}
            className={`relative flex-1 overflow-y-auto px-5 text-white ${styles.scroll}`}
          >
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
                <input
                  type="text"
                  name="search"
                  id="search"
                  className="flex-1 bg-transparent py-2 pl-2.5 outline-none placeholder:text-white/50"
                />
              </label>
                <CreateDiscussionButton prjName={prjName} category={category} chName={chName} />
            </nav>

            {/* Discussions */}
            <div className="flex flex-col gap-y-5">
                {/* {discussions.length > 0 ? (
                  <> */}
                    {discussions?.map((discussion, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between rounded-lg border border-blackLight p-5 transition-colors duration-100 ease-in-out hover:cursor-pointer hover:bg-white/15"
                      >
                        <div className="flex gap-5">
                          <Image
                            src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${discussion.creatorAvatar}` || defaultPic}
                            alt="avatar"
                            width={16}
                            height={16}
                            className="size-16 rounded-full bg-blackLight"
                          />
                          <div className="pr-5">
                            <h1 className="text-2xl font-medium">{discussion.discussionName}</h1>
                            <h2 className="text-xs text-white/75">{discussion.createdBy} | 3 days ago</h2>
                            <p className="mt-2 text-sm text-white/75">{discussion.description}</p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-2 text-white/75">
                          <AvatarGroup className="AvatarGroup pointer-events-none" max={4}>
                            {[defaultUrl, defaultUrl, defaultUrl, defaultUrl].map((url, index) => (
                              <Avatar key={index} src={url} />
                            ))}
                          </AvatarGroup>
                          <h1 className="w-max">15 messages</h1>
                        </div>
                      </div>
                      ))
                    }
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