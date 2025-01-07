import ConvertUserInfo from "@/app/(main)/project/[projectname]/[tabname]/components/convertUserInfo";
import ConvertIDToMessage from "@/app/(main)/project/[projectname]/[tabname]/components/ConvertIDToMessage";
import MessageTimestamp from "@/app/(main)/project/[projectname]/[tabname]/components/MessageTimestamp";
import { MdOutlineGifBox } from "react-icons/md";
import { BiChevronDown, BiPlus } from "react-icons/bi";

import { EmojiIcon, ReplyIcon, OpenMemberListIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons";
import { HiDotsHorizontal } from "react-icons/hi";
import EmojiPicker from "@/app/(main)/(messages)/messages/components/EmojiPicker";
import MessageWithReadMore from "@/app/(main)/(messages)/messages/components/MessageWithReadMore";
import MembersList from "@/app/(main)/project/[projectname]/[tabname]/components/internalMembersList";

import ChatInput from "./ChatInput";
import ChatMessages from "./ChatMessages";

export default function AllChats({
  discussionName,
  identifier,
  isMessage,
  isProjectChat,
  isDiscussion,
}: {
  discussionName: string;
  identifier: string;
  isMessage: boolean;
  isProjectChat: boolean;
  isDiscussion: boolean;
}) {
  return (
    <>
      <div className="flex h-screen flex-col overflow-hidden">
        {/* <div
          //   onClick={() => scrollToBottom()}
          className={`${!showScrollButton ? "pointer-events-none opacity-0" : "opacity-100"} fixed bottom-20 right-5 z-50 cursor-pointer rounded-full border border-white/20 bg-blackLight p-2 text-2xl text-white duration-150`}
        >
          <BiChevronDown />
        </div> */}

        <nav className="flex shrink-0 justify-between border-b border-white/10 px-5 py-[1.247rem] text-white">
          <h1 className="text-lg font-bold">{discussionName}</h1>
          {/* <button onClick={() => setShowMemberList((prev) => !prev)}>
            <OpenMemberListIcon size={25} />
          </button> */}
        </nav>

        <ChatMessages identifier={identifier} isMessage={isMessage} isProjectChat={isProjectChat} isDiscussion={isDiscussion} />

        {/* Input Section - Fixed at bottom */}
        <ChatInput
          message_identifier={""}
          project_identifier={""}
          discussion_identifier={identifier}
          isMessage={isMessage}
          isProjectChat={isProjectChat}
          isDiscussion={isDiscussion}
          // inputRef={inputRef}
          // scrollToBottom={scrollToBottom}
        />

        {/* {showMemberList && <MembersList hideWrapper />} */}
      </div>
    </>
  );
}
