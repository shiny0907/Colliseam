"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Avatar, AvatarGroup } from "@nextui-org/react";

export default function ProjectMembers({ memberUsernames }) {
  const supabase = createClient();
  const [avatarUrls, setAvatarUrls] = useState([]);

  useEffect(() => {
    async function fetchAvatarUrls() {
      const urls = [];
      for (const username of memberUsernames) {
        try {
          const { data, error } = await supabase.from("profiles").select("avatar_url").eq("id", username).single();

          if (error) throw error;

          if (data?.avatar_url) {
            urls.push(data.avatar_url);
          }
        } catch (error) {
          console.error(error);
        }
      }
      setAvatarUrls(urls);
    }

    fetchAvatarUrls();
  }, [memberUsernames, supabase]);

  return (
    <div className="pointer-events-none flex max-w-[2rem] space-x-2">
      <AvatarGroup
        max={3}
        renderCount={(count) => (
          <div className="flex items-center justify-center rounded-full bg-blackLight p-[0.4rem]">
            <p className="text-foreground ms-2 text-sm font-medium">+{count}</p>
          </div>
        )}
      >
        {avatarUrls.map((url, index) => (
          <Avatar size="sm" key={index} src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${url}`} />
        ))}
      </AvatarGroup>
    </div>
  );
}
