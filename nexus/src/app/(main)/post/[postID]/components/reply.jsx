"use client";
import { createClient } from "@/utils/supabase/client";
export default function ReplyField({ postID, avatarUrl }) {
  const supabase = createClient();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const content = formData.get("content");

    const { error } = await supabase.rpc("write_new_comment", {
      content: content,
      post_id: postID,
      parent: null,
    });

    if (error) {
      console.error("Error writing comment: ", error.message);
      return;
    }

    e.target.reset();
  };
  return (
    <form className="flex h-[72px] w-full items-center gap-2 border-b border-t border-blackLight px-5 py-4 text-sm" onSubmit={handleSubmit}>
      <img src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarUrl}`} className="h-full rounded-full" />
      <input
        type="text"
        name="content"
        placeholder="Write a Reply"
        className="w-full flex-grow rounded-full border border-[#ffffff50] bg-black px-4 py-2"
      />
    </form>
  );
}
