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

// The way back, for editing a post: Markdown (as toMarkdown writes it) into Tiptap JSON.
type Mark = { type: string; attrs?: Record<string, any> };
function parseInline(src: string, marks: Mark[] = []): JSONContent[] {
  const out: JSONContent[] = [];
  let buf = "";
  const flush = () => {
    if (buf) out.push(marks.length ? { type: "text", text: buf, marks } : { type: "text", text: buf });
    buf = "";
  };
  let i = 0;
  while (i < src.length) {
    const rest = src.slice(i);
    const c = src[i];
    if (c === "\\" && i + 1 < src.length) {
      buf += src[i + 1];
      i += 2;
      continue;
    }
    if (rest.startsWith("  \n") || c === "\n") {
      flush();
      out.push({ type: "hardBreak" });
      i += rest.startsWith("  \n") ? 3 : 1;
      continue;
    }
    if (c === "`") {
      const end = src.indexOf("`", i + 1);
      if (end > i) {
        flush();
        out.push({ type: "text", text: src.slice(i + 1, end), marks: [...marks, { type: "code" }] });
        i = end + 1;
        continue;
      }
    }
    const link = rest.match(/^\[((?:\\.|[^\]\\])*)\]\(([^)\s]+)\)/);
    if (link) {
      flush();
      out.push(...parseInline(link[1], [...marks, { type: "link", attrs: { href: link[2] } }]));
      i += link[0].length;
      continue;
    }
    const wrap = (["~~", "**", "*"] as const).find((d) => rest.startsWith(d));
    if (wrap) {
      // find the closing delimiter, skipping escaped characters
      let j = i + wrap.length;
      let end = -1;
      while (j < src.length) {
        if (src[j] === "\\") j += 2;
        else if (src.startsWith(wrap, j) && !(wrap === "*" && src.startsWith("**", j))) {
          end = j;
          break;
        } else j += src.startsWith("**", j) && wrap === "*" ? 2 : 1;
      }
      if (end > i + wrap.length) {
        flush();
        const type = wrap === "~~" ? "strike" : wrap === "**" ? "bold" : "italic";
        out.push(...parseInline(src.slice(i + wrap.length, end), [...marks, { type }]));
        i = end + wrap.length;
        continue;
      }
    }
    buf += c;
    i++;
  }
  flush();
  return out;
}

export function fromMarkdown(md?: string | null): JSONContent {
  const paras = (md || "").replace(/\r\n/g, "\n").trim().split(/\n{2,}/).filter(Boolean);
  return {
    type: "doc",
    content: paras.length ? paras.map((p) => ({ type: "paragraph", content: parseInline(p) })) : [{ type: "paragraph" }],
  };
}
