"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { useProject } from "@/app/(main)/project/context/ProjectContext";

export default function CreateAnnouncement({ projectId }) {
  const [content, setContent] = useState("");
  const [canPost, setCanPost] = useState(false);
  const { user } = useUser();
  const supabase = createClient();
  const { members } = useProject();

  useEffect(() => {
    if (!user || !members) return;

    const userMember = members.find((member) => member.user_id === user.id);
    setCanPost(userMember?.role === "admin" || userMember?.role === "owner");
  }, [user, members]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    await supabase.from("announcements").insert([
      {
        content: content.trim(),
        user_id: user.id,
        project_id: projectId,
      },
    ]);

    setContent("");
  };

  if (!canPost) return null;

  return (
    <form onSubmit={handleSubmit} className="border-t border-zinc-800 p-4">
      <div className="flex space-x-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write an announcement..."
          className="flex-1 resize-none rounded-lg bg-zinc-800 p-2 text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary"
          rows={3}
        />
        <button
          type="submit"
          disabled={!content.trim()}
          className="h-fit rounded-lg bg-primary px-4 py-2 font-semibold text-white transition-colors hover:bg-primary/80 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Post
        </button>
      </div>
    </form>
  );
}
