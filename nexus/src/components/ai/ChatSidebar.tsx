import { AIChatSession } from "@/lib/services/ai-chat";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { MessageSquarePlus, Trash2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface ChatSidebarProps {
  sessions: AIChatSession[];
  currentSession: AIChatSession | null;
  onSelectSession: (sessionId: string) => void;
  onCreateSession: () => void;
  onDeleteSession: (sessionId: string) => void;
  className?: string;
}

export function ChatSidebar({ sessions, currentSession, onSelectSession, onCreateSession, onDeleteSession, className }: ChatSidebarProps) {
  return (
    <div className={cn("flex h-full w-64 flex-col border-r border-blackLighter", className)}>
      <div className="p-4">
        <Button onClick={onCreateSession} className="w-full">
          <MessageSquarePlus className="mr-2 h-4 w-4" />
          New Chat
        </Button>
      </div>
      <ScrollArea>
        <div className="space-y-2 p-4">
          {sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => onSelectSession(session.id)}
              className={cn(
                "group flex w-full items-center justify-between rounded-lg bg-blackLight px-3 py-2 text-sm font-medium text-white",
                session.id === currentSession?.id ? "bg-blackLight text-white" : "hover:bg-blackLighter",
              )}
            >
              <div className="flex flex-col items-start">
                <span className="line-clamp-1">{session.title}</span>
                <span className="text-xs text-white">
                  {formatDistanceToNow(new Date(session.last_accessed), {
                    addSuffix: true,
                  })}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100",
                  session.id === currentSession?.id && "text-primary-foreground",
                )}
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  onDeleteSession(session.id);
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
