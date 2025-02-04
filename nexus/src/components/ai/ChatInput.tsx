import { useState, useRef, KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { PaperclipIcon, SendIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "@/app/ui/styles.module.css";

interface ChatInputProps {
  onSend: (content: string, files?: File[]) => Promise<void>;
  isLoading?: boolean;
  className?: string;
}

export function ChatInput({ onSend, isLoading, className }: ChatInputProps) {
  const [content, setContent] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = async () => {
    if (!content.trim() && files.length === 0) return;
    const messageContent = content;
    const messageFiles = files.length > 0 ? files : undefined;

    // Clear input immediately
    setContent("");
    setFiles([]);
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
    }

    // Send message after clearing
    await onSend(messageContent, messageFiles);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      if (content.trim()) {
        e.preventDefault();
        handleSend();
      } else {
        e.preventDefault();
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  return (
    <div className={cn("relative rounded-full", className)}>
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 p-2">
          {files.map((file, index) => (
            <div key={index} className="flex items-center gap-2 rounded-md bg-blackLighter px-3 py-1 text-sm text-white">
              <span>{file.name}</span>
              <button onClick={() => setFiles(files.filter((_, i) => i !== index))} className="text-white/80 hover:text-white">
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      <section
        style={{ width: "calc(100% - 40px)" }}
        className="mx-auto mb-5 flex shrink-0 items-start rounded-[25px] border border-black bg-blackLight px-2 py-[6px]"
      >
        <textarea
          ref={inputRef}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            e.target.style.height = "auto";
            e.target.style.height = e.target.scrollHeight + "px";

            if (e.target.scrollHeight > 288) {
              e.target.style.height = "288px";
            }
          }}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Message..."
          className={cn(
            "max-h-[288px] w-full resize-none bg-blackLight px-3 py-1 text-white placeholder:text-white/50 focus:outline-none",
            styles.scroll,
          )}
          disabled={isLoading}
        />

        <div className="flex gap-2">
          <div className="mx-1 w-[2px] rounded-full bg-white/10" />
          <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" multiple />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="box-content rounded-full p-1 text-white opacity-75 hover:bg-blackLighter hover:opacity-100"
          >
            <PaperclipIcon className="h-6 w-6" />
          </button>
          <div className="mx-1 w-[2px] rounded-full bg-white/10" />
          <button
            onClick={handleSend}
            disabled={isLoading || (!content.trim() && files.length === 0)}
            className="box-content rounded-full p-1 text-white opacity-75 hover:bg-blackLighter hover:opacity-100"
          >
            <SendIcon className="h-6 w-6" />
          </button>
        </div>
      </section>
    </div>
  );
}
