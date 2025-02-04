"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { common, createLowlight } from "lowlight";
import { useState, useCallback } from "react";

const MenuBar = ({ editor }: { editor: any }) => {
  const setLink = useCallback(() => {
    const url = window.prompt("Enter URL:");
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  }, [editor]);

  if (!editor) return null;

  return (
    <div className="flex flex-wrap gap-1 border-b bg-blackLight p-2 text-white/50">
      <div className="flex items-center gap-1">
        <select
          onChange={(e) => {
            const level = parseInt(e.target.value);
            editor.chain().focus().toggleHeading({ level }).run();
          }}
          value={[1, 2, 3].find((level) => editor.isActive("heading", { level })) || ""}
          className="h-8 rounded border border-gray-300 bg-blackLight text-sm text-white/50"
        >
          <option value="">Normal</option>
          <option value="1">Heading 1</option>
          <option value="2">Heading 2</option>
          <option value="3">Heading 3</option>
        </select>

        <div className="mx-1 h-6 w-px bg-gray-300" />

        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`rounded p-2 hover:bg-gray-200 ${editor.isActive("bold") ? "bg-gray-200" : ""}`}
          title="Bold (Ctrl+B)"
        >
          <b>B</b>
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`rounded p-2 hover:bg-gray-200 ${editor.isActive("italic") ? "bg-gray-200" : ""}`}
          title="Italic (Ctrl+I)"
        >
          <i>I</i>
        </button>
        <button
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={`rounded p-2 hover:bg-gray-200 ${editor.isActive("strike") ? "bg-gray-200" : ""}`}
          title="Strike"
        >
          <s>S</s>
        </button>

        <div className="mx-1 h-6 w-px bg-gray-300" />

        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`rounded p-2 hover:bg-gray-200 ${editor.isActive("bulletList") ? "bg-gray-200" : ""}`}
          title="Bullet List"
        >
          •
        </button>
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`rounded p-2 hover:bg-gray-200 ${editor.isActive("orderedList") ? "bg-gray-200" : ""}`}
          title="Numbered List"
        >
          1.
        </button>
        <button
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={`rounded p-2 hover:bg-gray-200 ${editor.isActive("codeBlock") ? "bg-gray-200" : ""}`}
          title="Code Block"
        >
          &lt;/&gt;
        </button>
        <button
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`rounded p-2 hover:bg-gray-200 ${editor.isActive("blockquote") ? "bg-gray-200" : ""}`}
          title="Quote"
        >
          "
        </button>
        <button onClick={setLink} className={`rounded p-2 hover:bg-gray-200 ${editor.isActive("link") ? "bg-gray-200" : ""}`} title="Add Link">
          🔗
        </button>
      </div>
    </div>
  );
};

export default function Notes() {
  const [content, setContent] = useState("");
  const [autoSaveStatus, setAutoSaveStatus] = useState("");

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: false,
        linkOnPaste: true,
      }),
      CodeBlockLowlight.configure({
        lowlight: createLowlight(common),
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      const newContent = editor.getHTML();
      setContent(newContent);
      // Simulate auto-save
      setAutoSaveStatus("Saving...");
      setTimeout(() => setAutoSaveStatus("Saved"), 500);
    },
    editorProps: {
      attributes: {
        class: "prose prose-sm sm:prose max-w-none focus:outline-none",
      },
    },
  });

  return (
    <div className="flex h-full w-full flex-col bg-blackLight shadow">
      <MenuBar editor={editor} />
      <div className="flex-1 overflow-auto">
        <EditorContent editor={editor} className="min-h-full p-4" />
      </div>
      {autoSaveStatus && <div className="border-t px-4 py-1 text-sm text-gray-500">{autoSaveStatus}</div>}
    </div>
  );
}
