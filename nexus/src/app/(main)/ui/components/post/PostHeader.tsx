"use client";
import Image from "next/image";
import Link from "next/link";
import { headerData } from "./types";
import TimeAgo from "react-timeago";
import CustomTooltip from "../CustomTooltip";
import { BiDotsHorizontalRounded } from "react-icons/bi";
import { Dropdown, DropdownMenu, DropdownTrigger, DropdownItem, Modal, ModalContent, useDisclosure } from "@nextui-org/react";
import { Share, Edit, Unhappy, Copy, Delete, Report } from "@/app/(main)/ui/components/postIcons";
import { createClient } from "@/utils/supabase/client";

export default function PostHeader({
  isSelf,
  username,
  displayName,
  userTitle,
  userSubtitle,
  userBio,
  userFollowers,
  userFollowing,
  userSkills,
  userPoints,
  href = "",
  tags,
  time,
  profilePicture,
  postID,
}: headerData) {
  const deleteModal = useDisclosure();
  const supabase = createClient();
  const deletePost = async () => {
    const { error } = await supabase.from("posts").delete().eq("id", postID);
    if (error) {
      console.log("Error deleting post: ", error.message);
    }
    deleteModal.onClose();
  };

  return (
    <header className="flex justify-between">
      <div className="flex items-center">
        <CustomTooltip
          profilePicture={profilePicture}
          displayName={displayName}
          href={href}
          username={username}
          userTitle={userTitle}
          userSubtitle={userSubtitle}
          userBio={userBio}
          userFollowers={userFollowers}
          userFollowing={userFollowing}
          userPoints={userPoints}
          userSkills={userSkills}
        >
          <Image src={profilePicture} alt="UserProfile" width={300} height={300} className="size-12 rounded-full" />
        </CustomTooltip>

        <div className="ml-2 flex flex-col">
          <div className="flex items-center">
            <CustomTooltip
              profilePicture={profilePicture}
              displayName={displayName}
              href={href}
              username={username}
              userTitle={userTitle}
              userSubtitle={userSubtitle}
              userBio={userBio}
              userFollowers={userFollowers}
              userFollowing={userFollowing}
              userPoints={userPoints}
              userSkills={userSkills}
            >
              <Link href={href} className="text-base font-bold leading-tight">
                {displayName}
              </Link>
            </CustomTooltip>

            <time className="pointer-events-none ml-2 text-xs opacity-75">
              <TimeAgo date={time} />
            </time>
          </div>
          <ol className="flex items-center gap-1">
            {tags &&
              tags.map((tagName, i) => {
                return (
                  <li key={i} className="mt-1 rounded-full bg-blackLight px-2 py-1 text-xs">
                    {tagName}
                  </li>
                );
              })}
            {
              /* in case there are no tags */
              tags.length === 0 && <li className="mt-1 rounded-full bg-blackLight px-2 py-1 text-xs">General</li>
            }
          </ol>
        </div>
      </div>

      <Dropdown
        placement="bottom-end"
        shouldBlockScroll={false}
        classNames={{
          content: "p-0",
        }}
        offset={0}
      >
        <DropdownTrigger>
          <button className="flex h-9 w-9 -translate-y-2 items-center justify-center self-start rounded-full duration-200 hover:bg-blackLight">
            <BiDotsHorizontalRounded className="h-5 w-5 opacity-70" />
          </button>
        </DropdownTrigger>
        <DropdownMenu
          itemClasses={{
            base: "rounded-xl hover:bg-blackLight text-white",
            title: "text-sm font-semibold flex gap-1.5 items-center",
          }}
          classNames={{
            base: "p-0",
            list: "bg-black border border-blackLight rounded-xl overflow-hidden p-2",
          }}
        >
          <DropdownItem textValue="Share">
            <Share />
            Share
          </DropdownItem>
          {isSelf ? (
            <DropdownItem textValue="Edit">
              <Edit />
              Edit
            </DropdownItem>
          ) : (
            <DropdownItem textValue="See Less of This">
              <Unhappy />
              See Less of This
            </DropdownItem>
          )}
          <DropdownItem textValue="Copy Link" onPress={() => navigator.clipboard.writeText(`${window.location.origin}/post/${postID}`)}>
            <Copy />
            Copy Link
          </DropdownItem>
          {isSelf ? (
            <DropdownItem className="text-red-700" textValue="Delete" onPress={deleteModal.onOpen}>
              <Delete />
              Delete
            </DropdownItem>
          ) : (
            <DropdownItem className="text-red-700" textValue="Report">
              <Report />
              Report
            </DropdownItem>
          )}
        </DropdownMenu>
      </Dropdown>
      <Modal
        isOpen={deleteModal.isOpen}
        onOpenChange={deleteModal.onOpenChange}
        aria-label="Delete Post"
        classNames={{
          backdrop: "bg-white/10 backdrop-opacity-10",
        }}
        hideCloseButton
        size="sm"
      >
        <ModalContent>
          {(onClose) => (
            <div className="flex flex-col gap-5 rounded-xl border border-blackLight bg-black p-5 text-white">
              <div className="flex flex-col items-center gap-5">
                <svg width="61" height="61" viewBox="0 0 61 61" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M30.5 30.5V16.8125M30.5 40.6453V40.7656M57.875 30.5C57.875 45.6188 45.6188 57.875 30.5 57.875C15.3812 57.875 3.125 45.6188 3.125 30.5C3.125 15.3812 15.3812 3.125 30.5 3.125C45.6188 3.125 57.875 15.3812 57.875 30.5Z"
                    stroke="#D6382D"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <h2 className="text-xl font-bold">Are you sure?</h2>
                <p className="w-2/3 text-center text-sm font-semibold text-white/75">
                  This post will delete immediately. This action cannot be undone.
                </p>
              </div>
              <div className="flex gap-2.5 font-semibold">
                <button className="flex w-full justify-center gap-1.5 rounded-full bg-blackLight py-2.5" onClick={onClose}>
                  Cancel
                </button>
                <button className="flex w-full justify-center gap-1.5 rounded-full bg-[#D6382D] py-2.5" onClick={deletePost}>
                  Delete
                </button>
              </div>
            </div>
          )}
        </ModalContent>
      </Modal>
    </header>
  );
}
