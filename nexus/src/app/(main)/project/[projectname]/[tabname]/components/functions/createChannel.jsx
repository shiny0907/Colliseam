"use client";
import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/user";

export default function CreateChannelModal({ prjName, category, onClose }) {
  const [channelName, setChannelName] = useState("");
  const [channelType, setChannelType] = useState("Chat");
  const [isLoading, setIsLoading] = useState(false);
  const user = useUser.getState().user;
  const supabase = createClient();

  const handleCreateChannel = async () => {
    if (!channelName.trim()) return;
    setIsLoading(true);

    const channelId = `${prjName}_${category}_${channelName}`.toLowerCase().replace(/\s+/g, '_');

    try {
      // Get project ID
      const { data: project } = await supabase
        .from("projects")
        .select("id")
        .eq("name", prjName)
        .single();

      if (!project) throw new Error("Project not found");

      // Get category ID
      const { data: categoryData } = await supabase
        .from("project_categories")
        .select("id")
        .eq("category_name", category)
        .eq("project_name", prjName)
        .single();

      if (!categoryData) throw new Error("Category not found");

      // Create channel
      const { data: channel, error: channelError } = await supabase
        .from("project_channels")
        .insert({
          channel_id: channelId,
          channel_name: channelName,
          channel_type: channelType,
          project_name: prjName,
          project_id: project.id,
          channel_parent: categoryData.id,
          creator: user?.id,
        })
        .select()
        .single();

      if (channelError) throw channelError;

      // Create chat entry for the channel
      const { data: chat, error: chatError } = await supabase
        .from("chats")
        .insert({
          type: "project_chat",
          channel_id: channelId,
          project_id: project.id,
          participants: [user?.id],
        })
        .select()
        .single();

      if (chatError) throw chatError;

      // Create project_chats entry
      const { error: projectChatError } = await supabase
        .from("project_chats")
        .insert({
          id: chat.id,
          project_id: project.id,
          category_id: categoryData.id,
          category_name: category,
          channel_id: channelId,
          channel_name: channelName,
        });

      if (projectChatError) throw projectChatError;

      // Create initial welcome message
      if (channelType === "Chat") {
        const { error: messageError } = await supabase
          .from("chat_messages")
          .insert({
            chat_id: chat.id,
            content: `Welcome to ${channelName}!`,
            sender_id: user?.id,
          });

        if (messageError) throw messageError;
      }

      setIsLoading(false);
      onClose();
    } catch (error) {
      console.error("Error creating channel:", error);
      setIsLoading(false);
    }
  };

  return (
    <div className="p-5">
      <h2 className="mb-5 text-xl font-bold text-white">Create Channel</h2>
      
      <div className="mb-5">
        <label className="mb-2 block text-sm font-medium text-white">Channel Name</label>
        <input
          type="text"
          value={channelName}
          onChange={(e) => setChannelName(e.target.value)}
          className="w-full rounded-lg border border-white/10 bg-blackLight p-2.5 text-white placeholder:text-white/50"
          placeholder="Enter channel name"
        />
      </div>

      <div className="mb-5">
        <label className="mb-2 block text-sm font-medium text-white">Channel Type</label>
        <select
          value={channelType}
          onChange={(e) => setChannelType(e.target.value)}
          className="w-full rounded-lg border border-white/10 bg-blackLight p-2.5 text-white"
        >
          <option value="Chat">Chat</option>
          <option value="Discussion">Discussion</option>
          <option value="Kanban Board">Kanban Board</option>
          <option value="Voice Chat">Voice Chat</option>
        </select>
      </div>

      <div className="flex justify-end gap-2">
        <button
          onClick={onClose}
          className="rounded-lg bg-blackLight px-4 py-2 text-white hover:bg-blackLighter"
        >
          Cancel
        </button>
        <button
          onClick={handleCreateChannel}
          disabled={isLoading}
          className="rounded-lg bg-primary px-4 py-2 text-white hover:bg-primary/80 disabled:opacity-50"
        >
          {isLoading ? "Creating..." : "Create Channel"}
        </button>
      </div>
    </div>
  );
}

