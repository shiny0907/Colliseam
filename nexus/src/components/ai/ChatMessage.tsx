import { ChatMessage as ChatMessageType } from "@/lib/services/ai-chat";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { User } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

interface ChatMessageProps {
  message: ChatMessageType;
  isLoading?: boolean;
  children?: React.ReactNode;
  ref?: React.RefObject<HTMLDivElement>;
  className?: string;
}

export function ChatMessage({ message, isLoading, children, ref, className }: ChatMessageProps) {
  return (
    <div ref={ref} className={cn("flex gap-3 p-4", className, message.role === "assistant" ? "bg-muted/50" : "bg-background")}>
      <Avatar className="h-8 w-8">
        {message.role === "assistant" ? (
          <div className="flex h-full w-full items-center justify-center bg-primary">AI</div>
        ) : (
          <User className="h-4 w-4" />
        )}
      </Avatar>
      <div className="flex-1 space-y-2">
        <div className={cn("prose dark:prose-invert max-w-none", isLoading && "opacity-50")}>
          <ReactMarkdown
            components={{
              code({
                node,
                inline,
                className,
                children,
                ...props
              }: {
                node?: any;
                inline?: boolean;
                className?: string;
                children?: React.ReactNode;
                [key: string]: any;
              }) {
                const match = /language-(\w+)/.exec(className || "");
                return !inline && match ? (
                  <SyntaxHighlighter style={vscDarkPlus} language={match[1]} PreTag="div">
                    {String(children).replace(/\n$/, "")}
                  </SyntaxHighlighter>
                ) : (
                  <code {...props} className={className}>
                    {children}
                  </code>
                );
              },
            }}
          >
            {message.content}
          </ReactMarkdown>
          {children}
        </div>
      </div>
    </div>
  );
}
