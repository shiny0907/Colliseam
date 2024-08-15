import type { Editor } from "@tiptap/react";
import BoldIcon from "./icons/bold.svg";
import CodeIcon from "./icons/code.svg";
import ItalicIcon from "./icons/italic.svg";
import LinkIcon from "./icons/link.svg";
import StrikeIcon from "./icons/strike.svg";
import UnderlineIcon from "./icons/underline.svg";

export default function ToolBar({
  editor,
}: {
  editor: Editor | null;
}) {
  if (!editor) {
    return null;
  }
  const setBold = () => {
    
    editor?.chain().focus().toggleBold().run();
  };
  const setItalic = () => {
    editor?.chain().focus().toggleItalic().run();
  };
  const setUnderline = () => {
    editor?.chain().focus().toggleUnderline().run();
  };
  const setStrike = () => {
    editor?.chain().focus().toggleStrike().run();
  };
  const setCode = () => {
    editor?.chain().focus().toggleCode().run();
  };

  //finish these two
  const setLink = () => null;

  return (
    <div className="flex flex-row items-center gap-x-2">
      <button type="button" className={editor.isActive("bold") ? "text-white" : "hover:text-white text-white/50"} onClick={setBold}>
        <BoldIcon />
      </button>
      <button type="button" className={editor.isActive("italic") ? "text-white " : "hover:text-white text-white/50"} onClick={setItalic}>
        <ItalicIcon />
      </button>
      <button
        type="button"
        className={editor.isActive("under") ? "text-white px-[3px]" : "hover:text-white text-white/50 px-[3px]"}
        onClick={setUnderline}
      >
        <UnderlineIcon />
      </button>
      <button type="button" className={editor.isActive("strike") ? "text-white " : "hover:text-white text-white/50"} onClick={setStrike}>
        <StrikeIcon />
      </button>
      <button type="button" className={editor.isActive("link") ? "text-white " : "hover:text-white text-white/50"} onClick={setLink}>
        <LinkIcon />
      </button>
      <button type="button" className={editor.isActive("code") ? "text-white " : "hover:text-white text-white/50"} onClick={setCode}>
        <CodeIcon />
      </button>
    </div>
  );
}
