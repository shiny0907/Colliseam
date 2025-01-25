"use client";
import "./ui/modernTextStyles.css";
import { ChatInput } from "@/components/ai/ChatInput";
import { TemporaryAIChat } from "@/components/ai/TemporaryAIChat";
import { useTemporaryAIChat } from "@/lib/store/ai/tempaichat";
import { useRef, useEffect } from "react";

export default function SeamaiPage() {
  const { messages, addMessage } = useTemporaryAIChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  async function onSend(content: string, files: File[] | undefined) {
    console.log("Sending message:", content, files);
    addMessage("user", content, files);
    const response = await fetch("/api/ai", {
      method: "POST",
      body: JSON.stringify({
        prompt: content,
        config: {
          model: "mixtral-8x7b-32768",
          temperature: 0.7,
        },
        messages,
      }),
    });
    const data = await response.json();
    console.log("Response:", data);
    addMessage("assistant", data.result, []);
  }
  return (
    <div className="h-full w-full p-5 text-white">
      <div className="flex h-full w-full flex-col items-center">
        <div className="w-1/2 text-center">
          <h1 className="text-[3rem] font-medium">
            Welcome to <span className="seamai-text font-bold">SeamAI</span>
          </h1>
          <p className="text-lg font-medium text-white/75">
            SeamAI is a powerful tool that allows you to create, manage and improve your projects in a matter of seconds.
          </p>
        </div>
      </div>
      <div className="flex flex-col space-y-2">
        <div className="flex h-[80%] flex-col space-y-4 overflow-y-auto overflow-x-hidden pb-20">
          {messages?.map((message, index) => <TemporaryAIChat key={index} message={message} className="text-wrap" />)}
          <div ref={messagesEndRef} />
        </div>
        <div className="fixed bottom-0 left-[20%] right-[2%] p-4">
          <ChatInput onSend={onSend} isLoading={false} className="bottom-0" />
        </div>
      </div>
    </div>
  );
}
