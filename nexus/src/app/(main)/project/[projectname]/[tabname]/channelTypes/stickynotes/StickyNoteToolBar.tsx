"use client";
import Cursor from "public/icons/stickynote-cursor.svg";
import StickyNote from "public/icons/project-stickynotes.svg";
import Type from "public/icons/icon-type.svg";
import Draw from "public/icons/icon-edit.svg";
import Reply from "public/icons/icon-message_circle.svg";
import Image from "next/image";
import { useState } from "react";
export default function StickyNoteToolbar({ className }: { className: string }) {
  const [select, setSelect] = useState(false);

  const [selectedTool, setSelectedTool] = useState<"cursor" | "stickyNote" | "type" | "draw" | "reply" | null>(null);

  const handleSelectTool = (tool: "cursor" | "stickyNote" | "type" | "draw" | "reply") => {
    setSelectedTool((prevTool) => (prevTool === tool ? null : tool));
  };

  const isCursorSelected = selectedTool === "cursor";
  const isStickyNoteSelected = selectedTool === "stickyNote";
  const isTypeSelected = selectedTool === "type";
  const isDrawSelected = selectedTool === "draw";
  const isReplySelected = selectedTool === "reply";
  return (
    <div className={`${className} absolute flex space-x-4 rounded-2xl bg-blackLighter p-2 text-white`}>
      <button
        onClick={() => handleSelectTool("cursor")}
        className={`${isCursorSelected && "bg-[#4178E6]"} select-none rounded-xl p-3 transition-all duration-75 ease-in-out`}
      >
        <Image src={Cursor} width={20} height={20} alt="Cursor" className={`select-none`} />
      </button>
      <button
        onClick={() => handleSelectTool("stickyNote")}
        className={`${isStickyNoteSelected && "bg-[#4178E6]"} select-none rounded-xl p-3 transition-all duration-75 ease-in-out`}
      >
        <Image src={StickyNote} width={20} height={20} alt="Sticky Note" className={`select-none`} />
      </button>
      <button
        onClick={() => handleSelectTool("type")}
        className={`${isTypeSelected && "bg-[#4178E6]"} select-none rounded-xl p-3 transition-all duration-75 ease-in-out`}
      >
        <Image src={Type} width={20} height={20} alt="Type" className={`select-none`} />
      </button>
      <button
        onClick={() => handleSelectTool("draw")}
        className={`${isDrawSelected && "bg-[#4178E6]"} select-none rounded-xl p-3 transition-all duration-75 ease-in-out`}
      >
        <Image src={Draw} width={20} height={20} alt="Draw" className={`select-none`} />
      </button>
      <button
        onClick={() => handleSelectTool("reply")}
        className={`${isReplySelected && "bg-[#4178E6]"} select-none rounded-xl p-3 transition-all duration-75 ease-in-out`}
      >
        <Image src={Reply} width={20} height={20} alt="Reply" className={`select-none`} />
      </button>
    </div>
  );
}
