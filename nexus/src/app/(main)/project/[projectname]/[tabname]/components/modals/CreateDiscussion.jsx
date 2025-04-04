"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useProject } from "@/app/(main)/project/context/ProjectContext";
import { useUser } from "@/lib/store/zustand/user";
import { useNavigation } from "@/lib/store/zustand/navigation";
import { toast } from "sonner";
import { Filter } from "bad-words";

export default function CreateDiscussion({ onClose }) {
  const { project } = useProject();
  const router = useRouter();
  const pathname = usePathname();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { channelID, channelUUID, categoryID } = useNavigation((state) => state);
  const { user } = useUser();
  // console.log("User:", user);
  // console.log("Channel ID:", channelID, "Category ID:", categoryID, "Channel UUID:", channelUUID);

  const filter = new Filter();

  const validateInput = () => {
    // Check for empty or whitespace-only title
    if (!title.trim()) {
      toast.error("Title is required");
      return false;
    }

    // Check title length (3-50 characters)
    if (title.length < 3 || title.length > 50) {
      toast.error("Title must be between 3 and 50 characters");
      return false;
    }

    // Check for profanity in title and description
    try {
      if (filter.isProfane(title)) {
        toast.error("Please keep the title appropriate");
        return false;
      }
      if (description && filter.isProfane(description)) {
        toast.error("Please keep the description appropriate");
        return false;
      }
    } catch (error) {
      console.error("Profanity filter error:", error);
    }

    // Check description length if provided (max 500 characters)
    if (description && description.length > 500) {
      toast.error("Description must be less than 500 characters");
      return false;
    }

    // Validate required IDs
    if (!project?.id) {
      toast.error("Missing project information");
      return false;
    }
    if (!channelID) {
      toast.error("Missing channel information");
      return false;
    }
    if (!categoryID) {
      toast.error("Missing category information");
      return false;
    }

    return true;
  };

  const createNewDiscussion = async () => {
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);

      if (!validateInput()) {
        setIsSubmitting(false);
        return;
      }

      const response = await fetch("/api/discussions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectID: project.id,
          discussionName: title.trim(),
          description: description.trim(),
          channelID: channelID,
          channelUUID: channelUUID,
          categoryID: categoryID,
          userID: user.id,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create discussion");
      }

      // const data = await response.json();
      const encodedId = btoa(categoryID.toString());
      toast.success("Discussion created successfully");
      router.push(`${pathname}?type=discussion&id=${encodedId}`);
      router.refresh();
      onClose();
    } catch (error) {
      console.error("Error creating discussion:", error);
      toast.error(error.message || "Failed to create discussion");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`no-scrollbar top-0 flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-3xl bg-black`}>
      <div className="flex w-full flex-col gap-4 p-4">
        <input
          type="text"
          placeholder="Discussion Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={50}
          className="w-full rounded-lg border border-white/10 bg-white/5 p-2 text-white outline-none"
          disabled={isSubmitting}
        />
        <textarea
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={500}
          className="h-32 w-full rounded-lg border border-white/10 bg-white/5 p-2 text-white outline-none"
          disabled={isSubmitting}
        />
        <button
          onClick={createNewDiscussion}
          disabled={isSubmitting}
          className="w-full rounded-lg bg-primary p-2 font-semibold text-white disabled:opacity-50"
        >
          {isSubmitting ? "Creating..." : "Create Discussion"}
        </button>
      </div>
    </div>
  );
}
