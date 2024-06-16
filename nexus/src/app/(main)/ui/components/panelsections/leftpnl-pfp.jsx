"use client";
import Image from "next/image";
import { IoEllipsisHorizontal } from "react-icons/io5";

export default function LeftPnlPFP({ username, avatar_urll, fullName }) {
  return (
    <div className="flex items-center bg-white p-4">
      <Image
        src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatar_urll}`}
        alt="profile picture"
        width={40}
        height={40}
      />
      <div className="ml-2">
        <p className="font-bold leading-5">{fullName}</p>
        <p className="text-xs text-stone-400">@{username}</p>
      </div>
      <button className="ml-auto">
        <IoEllipsisHorizontal />
      </button>
    </div>
  );
}
