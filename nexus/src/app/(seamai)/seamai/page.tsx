"use client";
import "./ui/modernTextStyles.css";
import { ChatInput } from "@/components/ai/ChatInput";
import { TemporaryAIChat } from "@/components/ai/TemporaryAIChat";
import { useTemporaryAIChat } from "@/lib/store/ai/tempaichat";
import { useRef, useEffect } from "react";
import { useProfile } from "@/lib/store/zustand/user";
import { TEMP_SEAMAI_SYSTEM_MESSAGE } from "@/lib/services/prompt_engineering/prompts/system_messages";

export const dynamic = "force-dynamic";

export default function SeamaiPage() {
  const { messages, addMessage } = useTemporaryAIChat();
  const { profile } = useProfile();
  // console.log(profile);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const hasMessages = messages.length > 1;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  async function onSend(content: string, files: File[] | undefined) {
    console.log("Sending message:", content, files);
    addMessage("user", content, files);
    // console.log("Temp system message:", TEMP_SEAMAI_SYSTEM_MESSAGE);
    const systemPrompt = TEMP_SEAMAI_SYSTEM_MESSAGE;

    const response = await fetch("/api/ai", {
      method: "POST",
      body: JSON.stringify({
        prompt: content,
        config: {
          model: "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo-128K",
          temperature: 0.7,
          top_p: 0.95,
          frequency_penalty: 0.1,
          presence_penalty: 0.1,
          max_tokens: 4096,
          stop_sequences: ["Human:", "Assistant:"],
          system_prompt: systemPrompt,
        },
        messages: messages.map((msg) => ({
          role: msg.role,
          content: msg.content,
        })),
      }),
    });

    try {
      const data = await response.json();
      console.log("Data:", data?.result);
      const result = data?.result;
      addMessage("assistant", result, []);
    } catch (error) {
      console.error("Error generating response:", error);
    }
  }

  return (
    <div className="h-screen w-full overflow-hidden bg-black to-black p-8">
      <div className="flex h-full w-full flex-col items-center">
        <div
          className={`transition-all duration-500 ease-in-out ${hasMessages ? "mb-4 scale-75 opacity-80" : "mb-12"} w-full max-w-3xl space-y-4 text-center`}
        >
          <h1
            className={`transition-all duration-500 ${hasMessages ? "text-[2.5rem]" : "text-[4rem]"} font-bold leading-tight tracking-tight text-white`}
          >
            Welcome to <span className="seamai-text bg-gradient-to-r from-blue-400 to-violet-500 bg-clip-text text-transparent">SeamAI</span>
          </h1>
          <p className={`mx-auto max-w-2xl text-xl font-medium leading-relaxed text-gray-300/90 ${hasMessages ? "hidden" : "block"}`}>
            SeamAI is a powerful tool that allows you to create, manage and improve your projects in a matter of seconds.
          </p>
        </div>
        <div
          className={`transition-all duration-500 ease-in-out ${hasMessages ? "w-full max-w-6xl" : "w-full max-w-4xl"} overflow-hidden rounded-2xl border border-gray-800/50 bg-gray-900/50 shadow-xl backdrop-blur-sm`}
        >
          <div
            className={`transition-all duration-500 ease-in-out ${hasMessages ? "h-[80vh]" : "h-[60vh]"} scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent overflow-y-auto p-6 pb-20`}
          >
            {messages.map((message, index) => (
              <TemporaryAIChat
                key={index}
                message={message}
                ref={index === messages.length - 1 ? messagesEndRef : undefined}
                avatarUrl={profile?.avatar_url || ""}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
          <div className="fixed bottom-0 left-0 right-0 -mb-2 h-24 bg-gradient-to-br from-transparent via-gray-900 to-gray-900 p-4">
            <ChatInput onSend={onSend} className="w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
