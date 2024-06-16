"use client";
import Image from "next/image";

export default function LeftPnlPFP(uid, avatar_urll) {
  return (
    <div className="flex flex-col bg-[#fff]">
      <div className="w-full flex justify-start ml-auto">
        <Image
          src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatar_urll}`}
          alt="profile picture"
          width={50}
          height={50}
        />
      </div>
    </div>
  );
}
