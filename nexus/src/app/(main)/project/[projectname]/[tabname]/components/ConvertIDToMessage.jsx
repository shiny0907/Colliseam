"use client";
import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import Image from "next/image";
export default function ConvertIDToMessage({ messageTable, messageID, className }) {
  const supabase = createClient();
  const [messageContent, setMessageContent] = useState("");
  const getMessage = async () => {
    try {
      if (messageID) {
        const { data: messageData, error: messageError } = await supabase
          .from(`${messageTable}`)
          .select("content")
          .eq("id", messageID)
          .single();
          
        if (messageError) throw messageError;
        setMessageContent(messageData.content);
        console.log(messageData.content);
        console.log("Message content:", messageData.content);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getMessage();
  }, []);

  return (
    <>
      {<p className={`${className} text-white `}>{messageContent}</p>}
    </>
  );
}
