"use client";
import React, { useEffect, useRef } from "react";
import { ChatMessage, useMessage } from "./messages";

export default function InitMessages({ messages }: { messages: ChatMessage[] }) {
  const initState = useRef(false);
  useEffect(() => {
    if (!initState.current) {
      useMessage.setState({ messages });
    }
    initState.current = true;
  });
  return <></>;
}
