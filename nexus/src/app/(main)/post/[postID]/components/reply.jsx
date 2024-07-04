"use client";
import { createClient } from "@/utils/supabase/client";
export default function ReplyField({ postID, avatarUrl }) {
  const handleSubmit = async (e) => {
    e.preventDefault();
    const supabase = createClient();
  };
  return (
    <form className="flex h-[72px] w-full items-center gap-4 border-b border-blackLight py-4 text-sm" onSubmit={handleSubmit}>
      <img src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarUrl}`} className="h-full rounded-full" />
      <input type="text" placeholder="Write a Reply" className="w-full flex-grow rounded-full border border-gray2 bg-black px-4 py-2" />
    </form>
  );
}
