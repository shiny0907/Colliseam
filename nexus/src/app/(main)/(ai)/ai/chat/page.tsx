"use client";
import { useAIChat } from "@/hooks/useAIChat";
import { ChatMessage } from "@/components/ai/ChatMessage";
import { ChatInput } from "@/components/ai/ChatInput";
import { ChatSidebar } from "@/components/ai/ChatSidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Loader2 } from "lucide-react";
import { useRef, useEffect } from "react";

export default function ChatPage() {
  const { sessions, currentSession, messages, isLoading, error, sendMessage, createSession, selectSession, deleteSession } = useAIChat();

  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="flex h-screen w-full">
      <ChatSidebar
        sessions={sessions}
        currentSession={currentSession}
        onSelectSession={selectSession}
        onCreateSession={() => createSession()}
        onDeleteSession={deleteSession}
      />
      <div className="flex flex-1 flex-col">
        {error && (
          <Alert variant="destructive" className="m-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <ScrollArea ref={scrollRef} className="flex-1 p-4 px-4">
          {currentSession ? (
            messages.length > 0 ? (
              <div className="flex flex-col space-y-4 py-4">
                {messages.map((message, index) => (
                  <ChatMessage
                    key={index}
                    message={message}
                    isLoading={isLoading && index === messages.length - 1}
                    className="hover:bg-muted/50 rounded-lg bg-primary p-4 text-white transition-colors"
                  />
                ))}
              </div>
            ) : (
              <div className="flex h-full items-center justify-center text-white">Start a conversation by typing a message below.</div>
            )
          ) : (
            <div className="flex h-full items-center justify-center text-white">Create a new chat or select an existing one to get started.</div>
          )}
        </ScrollArea>
        {isLoading && (
          <div className="flex items-center justify-center p-4">
            <Loader2 className="h-4 w-4 animate-spin text-white" />
          </div>
        )}
        {currentSession && (
          <div className="bottom-0 w-full p-4">
            <ChatInput onSend={sendMessage} isLoading={isLoading} />
          </div>
        )}
      </div>
    </div>
  );
}
