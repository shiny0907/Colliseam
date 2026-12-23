import type { JSONContent } from "@tiptap/react";

// Turns the composer's rich text (Tiptap JSON) into Markdown, which is what posts store.
// Supported: bold, italic, strikethrough, inline code, links, paragraphs and line breaks.
function escape(text: string) {
  return text.replace(/([\\`*_~[\]])/g, "\\$1");
}

function inline(nodes: JSONContent[] = []): string {
  return nodes
    .map((n) => {
      if (n.type === "hardBreak") return "  \n";
      if (n.type !== "text") return "";
      const marks = n.marks || [];
      const has = (t: string) => marks.some((m) => m.type === t);
      let s = has("code") ? "`" + (n.text || "").replace(/`/g, "") + "`" : escape(n.text || "");
      if (has("bold")) s = `**${s}**`;
      if (has("italic")) s = `*${s}*`;
      if (has("strike")) s = `~~${s}~~`;
      const link = marks.find((m) => m.type === "link");
      if (link?.attrs?.href) s = `[${s}](${link.attrs.href})`;
      return s;
    })
    .join("");
}

export function toMarkdown(doc?: JSONContent | null): string {
  if (!doc?.content) return "";
  return doc.content
    .map((block) => (block.type === "paragraph" ? inline(block.content) : ""))
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function isEmptyDoc(doc?: JSONContent | null) {
  return !toMarkdown(doc).trim();
}
