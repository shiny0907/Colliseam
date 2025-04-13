"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { format } from "date-fns";
import { useProject } from "@/app/(main)/project/context/ProjectContext";
import { useAnnouncements } from "@/lib/store/zustand/announcements";
import CreateAnnouncement from "./create-announcement";

export default function ProjectAnnouncements() {
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useUser();
  const supabase = createClient();
  const { project, isLoading: projectLoading } = useProject();
  const { announcements, setAnnouncements, addAnnouncement } = useAnnouncements();
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [announcements]);

  useEffect(() => {
    if (!project?.id) return;

    const fetchAnnouncements = async () => {
      const { data, error } = await supabase
        .from("announcements")
        .select(
          `
          *,
          profiles!announcements_user_id_fkey (
            full_name,
            username,
            avatar_url
          ),
          projects!announcements_project_id_fkey (
            name,
            description
          )
        `,
        )
        .eq("project_id", project.id)
        .order("created_at", { ascending: true }); // Changed to ascending to show oldest first

      if (error) {
        console.error("Error fetching announcements:", error.message);
        return;
      }

      setAnnouncements(data || []);
      setIsLoading(false);
    };

    fetchAnnouncements();

    // Set up real-time subscription
    const channel = supabase
      .channel("announcements_channel")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "announcements",
          filter: `project_id=eq.${project.id}`,
        },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            const { data: fullAnnouncement } = await supabase
              .from("announcements")
              .select(
                `
                *,
                profiles!announcements_user_id_fkey (
                  full_name,
                  username,
                  avatar_url
                ),
                projects!announcements_project_id_fkey (
                  name,
                  description
                )
              `,
              )
              .eq("id", payload.new.id)
              .single();

            if (fullAnnouncement) {
              addAnnouncement(fullAnnouncement);
            }
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, project?.id]);

  if (projectLoading || (isLoading && project?.id)) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-t-2 border-white"></div>
      </div>
    );
  }

  if (!project?.id) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <p className="text-white">Project not found</p>
      </div>
    );
  }

  return (
    <div className="scrollbar-thin flex h-[calc(100vh-1rem)] w-full flex-col">
      <div className="mt-6 flex items-center justify-between border-b border-blackLighter p-4">
        <h1 className="text-2xl font-bold text-white">{project.name} Announcements</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {announcements.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-zinc-400">No announcements yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map((announcement) => (
              <div key={announcement.id} className="rounded-lg bg-zinc-900 p-4 shadow-lg">
                <div className="flex items-center space-x-2">
                  <div className="h-8 w-8 overflow-hidden rounded-full bg-zinc-700">
                    {announcement.profiles?.avatar_url && (
                      <Image
                        width={40}
                        height={40}
                        src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${announcement.profiles.avatar_url}`}
                        alt="Profile"
                        className="size-16 h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-white">{announcement.profiles?.username || "Unknown User"}</p>
                    <p className="text-sm text-zinc-400">{format(new Date(announcement.created_at), "PPp")}</p>
                  </div>
                </div>
                <div className="mt-2 whitespace-pre-wrap text-white">{announcement.content}</div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="sticky bottom-0">
        <CreateAnnouncement projectId={project.id} />
      </div>
    </div>
  );
}
