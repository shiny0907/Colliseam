"use client";
import Image from "next/image";
import { IoEllipsisHorizontal } from "react-icons/io5";

export default function LeftPnlPFP({ username, avatar_urll, fullName }) {
  return (
    <div className="flex items-center gap-3 bg-black px-5 py-3 border-t border-t-blackLight">
      <Image className="rounded-full"
        src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatar_urll}`}
        alt="profile picture"
        width={40}
        height={40}
      />
      <div>
        <p className="font-bold leading-5">{fullName}</p>
        <p className="text-xs opacity-60">@{username}</p>
      </div>
      <button className="ml-auto">
        <IoEllipsisHorizontal />
      </button>
    </div>
  );
}
