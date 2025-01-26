"use client";
import "./ui/modernTextStyles.css";
import { ChatInput } from "@/components/ai/ChatInput";
import { TemporaryAIChat } from "@/components/ai/TemporaryAIChat";
import { useTemporaryAIChat } from "@/lib/store/ai/tempaichat";
import { useRef, useEffect } from "react";
import { useProfile } from "@/lib/store/user";

export default function SeamaiPage() {
  const { messages, addMessage } = useTemporaryAIChat();
  const { profile } = useProfile();
  // console.log(profile);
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

    const systemPrompt = `You are SeamAI, a helpful AI assistant focused on helping users with their projects. You are knowledgeable, precise, and always aim to provide actionable insights. When code is involved, you ensure it follows best practices and is well-documented.`;

    const response = await fetch("/api/ai", {
      method: "POST",
      body: JSON.stringify({
        prompt: content,
        config: {
          model: "mixtral-8x7b-32768",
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
        <div className="bg-muted/30 mt-8 h-full w-full overflow-y-auto rounded-lg p-4 pb-8">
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
        <div className="mt-4 w-full max-w-4xl bg-black">
          <ChatInput onSend={onSend} className="fixed bottom-2 w-full max-w-4xl" />
        </div>
      </div>
    </div>
  );
}
