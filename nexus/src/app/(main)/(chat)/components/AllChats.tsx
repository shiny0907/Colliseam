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
    <div className="flex h-screen flex-col overflow-hidden">
      <nav className="flex shrink-0 justify-between border-b border-white/10 px-5 py-[1.27rem] text-white">
        <h1 className="text-lg font-bold">{discussionName}</h1>
      </nav>

      <ChatMessages identifier={identifier} isMessage={isMessage} isProjectChat={isProjectChat} isDiscussion={isDiscussion} />

      <ChatInput
        message_identifier={""}
        project_identifier={""}
        discussion_identifier={identifier}
        isMessage={isMessage}
        isProjectChat={isProjectChat}
        isDiscussion={isDiscussion}
      />
    </div>
  );
}
