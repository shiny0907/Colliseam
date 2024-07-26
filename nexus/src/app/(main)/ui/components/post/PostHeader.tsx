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
        offset={-5}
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
          backdrop: "bg-black/60 bg-opacity-60",
        }}
        hideCloseButton
      >
        <ModalContent>
          {(onClose) => (
            <div className="rounded-xl border border-blackLight bg-black p-4 text-white">
              <h1 className="text-lg font-bold">Delete Post</h1>
              <p className="mt-2 text-sm">Are you sure you want to delete this post?</p>
              <div className="mt-4 flex justify-end">
                <button className="text-sm" onClick={onClose}>
                  Cancel
                </button>
                <button className="ml-2 text-sm text-red-700" onClick={deletePost}>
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
