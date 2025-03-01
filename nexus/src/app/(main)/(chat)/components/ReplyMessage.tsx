"use client";
import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { ChatMessage, useMessage } from "@/lib/store/messages";
export default function ReplyMessage({ messageID, className }: { messageID: string; className: string }) {
  const supabase = createClient();
  const [message, setMessage] = useState<ChatMessage | null>(null);
  async function getMessage() {
    try {
      if (messageID) {
        const { data: messageData, error: messageError } = await supabase
          .from(`chat_messages`)
          .select("*, profiles!chat_messages_sender_id_fkey(*)")
          .eq("id", messageID)
          .single();

        if (messageError) throw messageError;
        setMessage(messageData as ChatMessage); // @ts-expect-error
        console.log(messageData.content); // @ts-expect-error
        console.log("Message content:", messageData.content);
      }
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    getMessage();
  }, [messageID, supabase]);

  return (
    <>
      <Image
        width={24}
        height={24}
        src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${message?.profiles?.avatar_url}`}
        alt={`${message?.profiles?.username || "User"}'s profile`}
        className="mx-2 size-6 rounded-full"
      />
      <span className={`${className} font-medium text-primary`}>{message?.profiles?.username || "Unknown User"}</span>
      <span className="ml-2 line-clamp-1">{message?.content}</span>
    </>
  );
}
// <div className={`${className} text-white flex flex-col spacey-2`}>
//   <div className="flex items-center space-x-2">
//     <Image
//       width={10}
//       height={10}
//       src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${message?.profiles?.avatar_url}`}
//       alt={`${message?.profiles?.username || "User"}'s profile`}
//       className="size-10 rounded-full"
//     />
//     {message?.profiles?.username}
//   </div>
//   <p className="text-white">{message?.content}</p>
// </div>
