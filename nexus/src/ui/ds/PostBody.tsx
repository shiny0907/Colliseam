"use client";
// A post's content in the order it was written, like Threads: text, photos, more text, more photos.
// Photos next to each other form one row (a carousel); text blocks are Markdown (bold, italic, strike, code, links).
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { twMerge } from "tailwind-merge";
import PhotoGrid from "@/ui/ds/PhotoGrid";

export type ContentBlock = { id?: string; type: "text" | "image"; content: string; position?: number };
export type PostPart = { kind: "text"; text: string } | { kind: "photos"; photos: string[] };

// blocks in order -> parts: text blocks stay separate paragraphs, photos in a row become one carousel
export function toParts(blocks: ContentBlock[], extraPhotos: string[] = []): PostPart[] {
  const parts: PostPart[] = [];
  [...blocks]
    .sort((a, b) => (a.position || 0) - (b.position || 0))
    .forEach((b) => {
      if (!b.content) return;
      const last = parts[parts.length - 1];
      if (b.type === "image") {
        if (last?.kind === "photos") last.photos.push(b.content);
        else parts.push({ kind: "photos", photos: [b.content] });
      } else if (b.content.trim()) {
        if (last?.kind === "text") last.text += "\n\n" + b.content;
        else parts.push({ kind: "text", text: b.content });
      }
    });
  if (extraPhotos.length) parts.push({ kind: "photos", photos: extraPhotos });
  return parts;
}

export function Markdown({ text, className }: { text: string; className?: string }) {
  return (
    <div className={twMerge("ds-md ds-body break-words", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        allowedElements={["p", "strong", "em", "del", "code", "a", "br"]}
        unwrapDisallowed
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>
              {children}
            </a>
          ),
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}

export default function PostBody({ parts, className }: { parts: PostPart[]; className?: string }) {
  if (!parts.length) return null;
  return (
    <div className={twMerge("flex flex-col gap-4", className)}>
      {parts.map((p, i) => (p.kind === "text" ? <Markdown key={i} text={p.text} /> : <PhotoGrid key={i} photos={p.photos} />))}
    </div>
  );
}
