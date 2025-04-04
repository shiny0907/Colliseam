"use client";
import { useEffect } from "react";
import { ChatMessage, useMessage } from "../zustand/messages";

export default function InitMessages({ messages }: { messages: ChatMessage[] | null }) {
  useEffect(() => {
    if (messages) {
      // Set messages directly without clearing optimisticIds
      useMessage.setState((state) => ({
        ...state,
        messages: messages,
      }));
    }
  }, [messages]);

  return null;
}
