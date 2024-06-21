"use client";
import { createClient } from "@/utils/supabase/client";
export default async function ReplyField({ postID, avatarUrl }) {
  const handleSubmit = async (e) => {
    e.preventDefault();
    const client = createClient();
    const { data, error } = await client.from("replies").insert([
      {
        post_id: postID,
        user_id: client.auth.user().id,
        content: e.target[0].value,
      },
    ]);
    if (error) {
      console.error(error);
    } else {
      e.target[0].value = "";
    }
  };
  return (
    <form className="w-full flex items-center gap-4 py-4 h-[72px] text-sm border-b border-blackLight" onSubmit={handleSubmit}>
      <img src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarUrl}`} className="h-full rounded-full" />
      <input type="text" placeholder="Write a Reply" className="bg-black w-full py-2 px-4 rounded-full flex-grow border border-gray2" />
    </form>
  );
}
