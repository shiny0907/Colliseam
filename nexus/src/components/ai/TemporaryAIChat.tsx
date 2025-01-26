import { TemporaryAIContentType } from "@/lib/store/ai/tempaichat";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { User } from "lucide-react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import Image from "next/image";

interface ChatMessageProps {
  message: TemporaryAIContentType | undefined;
  isLoading?: boolean;
  children?: React.ReactNode;
  ref?: React.RefObject<HTMLDivElement>;
  className?: string;
  avatarUrl: string;
}

export function TemporaryAIChat({ message, isLoading, children, ref, avatarUrl, className }: ChatMessageProps) {
  return (
    <div
      ref={ref}
      className={cn("animate-fade-in flex items-start gap-3 p-4", className, message?.role === "assistant" ? "bg-muted/50" : "bg-background")}
    >
      <Avatar className="h-10 w-10">
        {message?.role === "assistant" ? (
          <div className="flex h-full w-full items-center justify-center bg-primary">AI</div>
        ) : (
          // <User className="h-5 w-5" />
          <Image
            src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarUrl}`}
            alt="avatar"
            width={40}
            height={40}
            className="h-10 w-10 rounded-full border-none object-cover"
          />
        )}
      </Avatar>
      <div className="flex-1 space-y-2 text-white">
        <div className={cn("prose dark:prose-invert max-w-none rounded-2xl border border-primary p-2 text-white", isLoading && "opacity-50")}>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw]}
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
              p: (props: any) => <p className="mb-4 last:mb-0" {...props} />,
              ul: (props: any) => <ul className="mb-4 list-disc pl-6 last:mb-0" {...props} />,
              ol: (props: any) => <ol className="mb-4 list-decimal pl-6 last:mb-0" {...props} />,
              li: (props: any) => <li className="mb-2 last:mb-0" {...props} />,
              h1: (props: any) => <h1 className="mb-4 text-2xl font-bold" {...props} />,
              h2: (props: any) => <h2 className="mb-3 text-xl font-bold" {...props} />,
              h3: (props: any) => <h3 className="mb-2 text-lg font-bold" {...props} />,
              a: (props: any) => <a className="text-blue-500 hover:underline" {...props} />,
              blockquote: (props: any) => <blockquote className="border-l-4 border-gray-300 pl-4 italic" {...props} />,
            }}
          >
            {message?.content}
          </ReactMarkdown>
          {children}
        </div>
      </div>
    </div>
  );
}
