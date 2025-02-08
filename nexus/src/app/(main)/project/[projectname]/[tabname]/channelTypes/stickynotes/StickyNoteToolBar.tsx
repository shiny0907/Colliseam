"use client";
import Type from "public/icons/icon-type.svg";
import Draw from "public/icons/icon-edit.svg";
import Reply from "public/icons/icon-message_circle.svg";
import Lock from "public/icons/icon-lock.svg";
import AlignCenter from "public/icons/icon-align-center.svg";
import IncreaseFont from "public/icons/icon-increasefont.svg";
import DecreaseFont from "public/icons/icon-decreasefont.svg";
import Smile from "public/icons/icon-smile.svg";
import Delete from "public/icons/icon-delete.svg";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";
import { useStickyNotes } from "@/lib/store/stickynotes";
import { useState } from "react";

export default function StickyNoteToolbar({ className, stickynoteID }: { className: string; stickynoteID: number }) {
  const { deleteStickyNote } = useStickyNotes();
  const supabase = createClient();
  const [selectedTool, setSelectedTool] = useState<
    "lock" | "edit" | "align" | "type" | "increase" | "decrease" | "smile" | "reply" | "delete" | null
  >(null);

  const handleSelectTool = (tool: "lock" | "edit" | "align" | "type" | "increase" | "decrease" | "smile" | "reply" | null) => {
    setSelectedTool((prevTool) => (prevTool === tool ? null : tool));
  };

  const isLockSelected = selectedTool === "lock";
  const isEditSelected = selectedTool === "edit";
  const isAlignSelected = selectedTool === "align";
  const isTypeSelected = selectedTool === "type";
  const isIncreaseSelected = selectedTool === "increase";
  const isDecreaseSelected = selectedTool === "decrease";
  const isSmileSelected = selectedTool === "smile";
  const isReplySelected = selectedTool === "reply";

  async function handleDelete() {
    try {
      console.log("Deleting stickynote with ID:", stickynoteID);
      const { error } = await supabase.from("project_stickynotes").delete().eq("id", stickynoteID);
      if (error) throw error;
      // deleteStickyNote(stickynoteID);
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className={`${className} flex items-center space-x-1 rounded-xl bg-blackLighter p-1.5 text-white shadow-lg`}>
      <button
        onClick={() => handleSelectTool("lock")}
        className={`${isLockSelected ? "bg-[#4178E6]" : ""} flex h-8 w-8 select-none items-center justify-center rounded-lg transition-all duration-75 ease-in-out hover:bg-[#4178E6]/20`}
      >
        <Image src={Lock} width={20} height={20} alt="Lock" className="select-none" />
      </button>
      <button
        onClick={() => handleSelectTool("edit")}
        className={`${isEditSelected ? "bg-[#4178E6]" : ""} flex h-8 w-8 select-none items-center justify-center rounded-lg transition-all duration-75 ease-in-out hover:bg-[#4178E6]/20`}
      >
        <Image src={Draw} width={20} height={20} alt="Edit" className="select-none" />
      </button>
      <button
        onClick={() => handleSelectTool("align")}
        className={`${isAlignSelected ? "bg-[#4178E6]" : ""} flex h-8 w-8 select-none items-center justify-center rounded-lg transition-all duration-75 ease-in-out hover:bg-[#4178E6]/20`}
      >
        <Image src={AlignCenter} width={20} height={20} alt="Align" className="select-none" />
      </button>
      <button
        onClick={() => handleSelectTool("increase")}
        className={`${isIncreaseSelected ? "bg-[#4178E6]" : ""} flex h-8 w-8 select-none items-center justify-center rounded-lg transition-all duration-75 ease-in-out hover:bg-[#4178E6]/20`}
      >
        <Image src={IncreaseFont} width={20} height={20} alt="Increase Font" className="select-none" />
      </button>
      <button
        onClick={() => handleSelectTool("decrease")}
        className={`${isDecreaseSelected ? "bg-[#4178E6]" : ""} flex h-8 w-8 select-none items-center justify-center rounded-lg transition-all duration-75 ease-in-out hover:bg-[#4178E6]/20`}
      >
        <Image src={DecreaseFont} width={20} height={20} alt="Decrease Font" className="select-none" />
      </button>
      <button
        onClick={() => handleSelectTool("smile")}
        className={`${isSmileSelected ? "bg-[#4178E6]" : ""} flex h-8 w-8 select-none items-center justify-center rounded-lg transition-all duration-75 ease-in-out hover:bg-[#4178E6]/20`}
      >
        <Image src={Smile} width={20} height={20} alt="Emoji" className="select-none" />
      </button>
      <button
        onClick={() => handleSelectTool("reply")}
        className={`${isReplySelected ? "bg-[#4178E6]" : ""} flex h-8 w-8 select-none items-center justify-center rounded-lg transition-all duration-75 ease-in-out hover:bg-[#4178E6]/20`}
      >
        <Image src={Reply} width={20} height={20} alt="Reply" className="select-none" />
      </button>
      <button
        onClick={() => handleDelete()}
        className={`flex h-8 w-8 select-none items-center justify-center rounded-lg transition-all duration-75 ease-in-out hover:bg-red-500`}
      >
        <Image src={Delete} width={20} height={20} alt="Delete" className="select-none hue-rotate-[313deg] invert-[0.3] saturate-[5000000%] sepia-[1]" />
      </button>
    </div>
  );
}
