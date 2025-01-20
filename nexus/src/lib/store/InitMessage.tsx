"use client";
import React, { useEffect } from "react";
import { ChatMessage, useMessage } from "./messages";

export default function InitMessages({ messages }: { messages: ChatMessage[] | null }) {
  useEffect(() => {
    if (messages) {
      // Set messages directly without clearing optimisticIds
      useMessage.setState((state) => ({
        ...state,
        messages: messages
      }));
    }
  }, [messages]);

  return null;
}
