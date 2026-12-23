"use client";
import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent, type JSONContent, type Editor } from "@tiptap/react";
import Document from "@tiptap/extension-document";
import Paragraph from "@tiptap/extension-paragraph";
import Text from "@tiptap/extension-text";
import Bold from "@tiptap/extension-bold";
import Italic from "@tiptap/extension-italic";
import Strike from "@tiptap/extension-strike";
import Code from "@tiptap/extension-code";
import Link from "@tiptap/extension-link";
import HardBreak from "@tiptap/extension-hard-break";
import History from "@tiptap/extension-history";
import Placeholder from "@tiptap/extension-placeholder";
import { MENTION_AT_CARET, MentionList, useMentionPeople, type MentionPerson } from "@/ui/ds/Mentions";
import { Bold as BoldIcon, Italic as ItalicIcon, Strikethrough, Link2, Code as CodeIcon, Check, X } from "lucide-react";

// Figma "Create Post": a formatting row (B, I, S, link, code) over the text.
// Underline is left out on purpose: on the web, underlined text reads as a link.
export default function RichText({
  value,
  onChange,
  placeholder,
  autoFocus,
  onFocusChange,
  onPasteFiles,
  className,
}: {
  value?: JSONContent | null;
  onChange: (doc: JSONContent) => void;
  placeholder: string;
  autoFocus?: boolean;
  onFocusChange?: (focused: boolean) => void;
  onPasteFiles?: (files: File[]) => void;
  className?: string;
}) {
  const [focused, setFocused] = useState(false);
  const pasteRef = useRef(onPasteFiles);
  pasteRef.current = onPasteFiles;

  // @mentions: the word after @ at the caret, where to show the list, and which row is lit
  const [query, setQuery] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<{ left: number; top: number; bottom: number } | null>(null);
  const [active, setActive] = useState(0);
  const items = useMentionPeople(query);
  const menu = useRef({ open: false, items: [] as MentionPerson[], active: 0, pick: (_p: MentionPerson) => {}, close: () => {} });
  const look = (ed: Editor) => {
    const { $from, empty } = ed.state.selection;
    const m = empty ? MENTION_AT_CARET.exec($from.parent.textBetween(Math.max(0, $from.parentOffset - 32), $from.parentOffset, undefined, "\ufffc")) : null;
    if (!m) return setQuery(null);
    const c = ed.view.coordsAtPos($from.pos);
    setAnchor({ left: c.left, top: c.top, bottom: c.bottom });
    setQuery(m[1]);
  };

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      Document,
      Paragraph,
      Text,
      Bold,
      Italic,
      Strike,
      Code,
      HardBreak,
      History,
      Link.configure({ openOnClick: false, autolink: true, HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" } }),
      Placeholder.configure({ placeholder }),
    ],
    content: value || undefined,
    autofocus: autoFocus ? "end" : false,
    editorProps: {
      attributes: { class: "ds-rich min-h-6 text-[15px] leading-6 text-white outline-none", "aria-label": placeholder },
      handleKeyDown: (_view, e) => {
        const m = menu.current;
        if (!m.open || !m.items.length) return false;
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          setActive((a) => (a + (e.key === "ArrowDown" ? 1 : m.items.length - 1)) % m.items.length);
          return true;
        }
        if (e.key === "Enter" || e.key === "Tab") {
          m.pick(m.items[m.active] || m.items[0]);
          return true;
        }
        if (e.key === "Escape") {
          m.close();
          return true;
        }
        return false;
      },
      handlePaste: (_view, event) => {
        const files = Array.from(event.clipboardData?.files || []).filter((f) => f.type.startsWith("image/"));
        if (files.length && pasteRef.current) {
          pasteRef.current(files);
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getJSON());
      look(editor);
    },
    onSelectionUpdate: ({ editor }) => look(editor),
    onFocus: () => {
      setFocused(true);
      onFocusChange?.(true);
    },
    onBlur: () => {
      setTimeout(() => setQuery(null), 120);
      setFocused(false);
      onFocusChange?.(false);
    },
  });

  // keep in step when a draft is loaded from outside
  useEffect(() => {
    if (!editor || !value) return;
    if (JSON.stringify(editor.getJSON()) !== JSON.stringify(value)) editor.commands.setContent(value, false);
  }, [value, editor]);

  useEffect(() => setActive(0), [query]);
  // writes @username as a link to their profile, then a space
  const pick = (p: MentionPerson) => {
    if (!editor) return;
    const { $from } = editor.state.selection;
    const m = MENTION_AT_CARET.exec($from.parent.textBetween(Math.max(0, $from.parentOffset - 32), $from.parentOffset, undefined, "\ufffc"));
    const from = $from.pos - ((m?.[1].length ?? 0) + 1);
    editor
      .chain()
      .focus()
      .deleteRange({ from, to: $from.pos })
      .insertContent([
        { type: "text", text: `@${p.username}`, marks: [{ type: "link", attrs: { href: `/profile/${p.username}`, target: null } }] },
        { type: "text", text: " " },
      ])
      .unsetMark("link")
      .run();
    setQuery(null);
  };
  menu.current = { open: query !== null, items, active, pick, close: () => setQuery(null) };

  return (
    <div className={className}>
      <Toolbar editor={editor} visible={focused} />
      <EditorContent editor={editor} />
      <MentionList items={query === null ? [] : items} active={active} onPick={pick} onHover={setActive} anchor={anchor} place="below" />
    </div>
  );
}

function Toolbar({ editor, visible }: { editor: Editor | null; visible: boolean }) {
  const [linking, setLinking] = useState(false);
  const [url, setUrl] = useState("");
  const keepOpen = linking;
  if (!editor) return null;

  const btn = (label: string, active: boolean, onClick: () => void, Icon: typeof BoldIcon, shortcut?: string) => (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      title={shortcut ? `${label} (${shortcut})` : label}
      className={`flex size-7 items-center justify-center rounded-md transition-colors ${active ? "bg-blackLighter text-white" : "text-white/55 hover:bg-blackLight hover:text-white"}`}
    >
      <Icon className="size-4" strokeWidth={2} />
    </button>
  );

  const applyLink = () => {
    const href = url.trim();
    if (!href) editor.chain().focus().extendMarkRange("link").unsetLink().run();
    else editor.chain().focus().extendMarkRange("link").setLink({ href: /^https?:\/\//i.test(href) ? href : `https://${href}` }).run();
    setLinking(false);
    setUrl("");
  };

  return (
    <div
      className={`-ml-1.5 flex h-8 items-center gap-0.5 overflow-hidden transition-all duration-150 ${visible || keepOpen ? "mb-1.5 max-h-8 opacity-100" : "pointer-events-none mb-0 max-h-0 opacity-0"}`}
    >
      {linking ? (
        <div className="flex flex-1 items-center gap-1">
          <Link2 className="ml-1.5 size-4 shrink-0 text-white/50" strokeWidth={2} />
          <input
            autoFocus
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
              if (e.key === "Escape") {
                e.preventDefault();
                setLinking(false);
                editor.commands.focus();
              }
            }}
            placeholder="Paste a link and press Enter"
            className="h-7 min-w-0 flex-1 bg-transparent px-1 text-sm text-white outline-none placeholder:text-white/40"
          />
          <button type="button" onClick={applyLink} className="flex size-7 items-center justify-center rounded-md text-white/70 hover:bg-blackLight hover:text-white" aria-label="Add link">
            <Check className="size-4" strokeWidth={2} />
          </button>
          <button
            type="button"
            onClick={() => {
              setLinking(false);
              editor.commands.focus();
            }}
            className="flex size-7 items-center justify-center rounded-md text-white/70 hover:bg-blackLight hover:text-white"
            aria-label="Cancel"
          >
            <X className="size-4" strokeWidth={2} />
          </button>
        </div>
      ) : (
        <>
          {btn("Bold", editor.isActive("bold"), () => editor.chain().focus().toggleBold().run(), BoldIcon, "Ctrl+B")}
          {btn("Italic", editor.isActive("italic"), () => editor.chain().focus().toggleItalic().run(), ItalicIcon, "Ctrl+I")}
          {btn("Strikethrough", editor.isActive("strike"), () => editor.chain().focus().toggleStrike().run(), Strikethrough, "Ctrl+Shift+S")}
          <span className="mx-1 h-4 w-px bg-blackLighter" />
          {btn("Link", editor.isActive("link"), () => {
            setUrl(editor.getAttributes("link").href || "");
            setLinking(true);
          }, Link2)}
          {btn("Code", editor.isActive("code"), () => editor.chain().focus().toggleCode().run(), CodeIcon, "Ctrl+E")}
        </>
      )}
    </div>
  );
}
