"use client";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";

// components
import { PrimaryButton } from "@/ui/standards/Buttons";
import { BlackLightInput, PostInput, ContentBlock } from "@/ui/standards/Inputs";
//
import { avatar_link_template } from "@/lib/types/links";
import { createPost } from "@/lib/api/posts/post";

export default function QuickPost({ user_id, username, avatar_url }: { user_id: string; username: string; avatar_url: string }) {
  // Rich content blocks for post content (text + images)
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([]);

  // Tag management
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState<string>("");
  const [isTagInputVisible, setIsTagInputVisible] = useState<boolean>(false);

  // UI state
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();

  // Add a tag to the list
  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  // Remove a tag from the list
  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  // Handle form submission
  const handleSubmit = async () => {
    // Ensure we have properly sorted blocks
    const sortedBlocks = [...contentBlocks].sort((a, b) => a.position - b.position);

    // Extract text content for the title (from the first text block)
    const firstTextBlock = sortedBlocks.find((block) => block.type === "text");
    const title = firstTextBlock ? firstTextBlock.content.trim() : "";

    // Create formatted content blocks to save
    const formattedBlocks = sortedBlocks.map((block) => ({
      type: block.type,
      content: block.content,
      position: block.position,
    }));

    // Validate form
    if (!title) {
      setError("Post content is required");
      return;
    }

    if (tags.length === 0) {
      setError("At least one tag is required");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Use the user_id passed from the parent component
      const userId = user_id;

      const postId = await createPost({
        title: title, // Use first text block as title
        type: "text",
        userId,
        tagIds: tags, // Note: This would normally be tag IDs, not names
        contentBlocks: formattedBlocks, // Send the formatted blocks with position
      });

      if (postId) {
        // Reset form
        setContentBlocks([]);
        setTags([]);

        // Refresh the feed
        router.refresh();
      } else {
        setError("Failed to create post");
      }
    } catch (err) {
      setError("An error occurred while creating the post");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-auto w-full items-center justify-center border-b border-blackLight pb-4">
      <div className="flex w-3/4 flex-col items-center justify-center py-4">
        <div className="flex w-full space-x-4">
          <div className="pt-3">
            <Image
              width={40}
              height={40}
              src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatar_url}`}
              alt={username}
              className="h-12 w-12 rounded-full"
            />
          </div>
          <div className="flex w-full flex-col space-y-3">
            {/* Rich content editor (text + images) */}
            <PostInput value={contentBlocks} onChange={setContentBlocks} placeholder="What's on your mind?" className="w-full" maxHeight="250px" />

            <div className="flex w-full justify-between">
              <div className="flex items-center space-x-2">
                {isTagInputVisible ? (
                  <div className="flex items-center space-x-2">
                    <BlackLightInput
                      type="text"
                      placeholder="Add tag"
                      value={tagInput}
                      onChange={(e: any) => setTagInput(e.target.value)}
                      onKeyDown={(e: any) => e.key === "Enter" && addTag()}
                      className="w-32 rounded-full border border-blackLighter px-2 py-1"
                    />
                    <PrimaryButton onClick={addTag} className="ml-1 px-2 py-1 text-sm">
                      Add
                    </PrimaryButton>
                  </div>
                ) : (
                  <PrimaryButton onClick={() => setIsTagInputVisible(true)} className="font-bold">
                    + Add Tags
                  </PrimaryButton>
                )}
                <p className="text-sm font-bold text-white/50">Minimum 1</p>
              </div>
              <PrimaryButton
                onClick={handleSubmit}
                disabled={isSubmitting || contentBlocks.length === 0 || tags.length === 0}
                className={`font-bold ${isSubmitting ? "opacity-50" : ""}`}
              >
                {isSubmitting ? "Posting..." : "Post"}
              </PrimaryButton>
            </div>

            {/* Display tags */}
            {tags.length > 0 && (
              <div className="mt-1 flex flex-wrap gap-1">
                {tags.map((tag) => (
                  <div key={tag} className="flex items-center rounded-full bg-blackLight px-2 py-1 text-xs">
                    {tag}
                    <button onClick={() => removeTag(tag)} className="ml-1 text-white/50 hover:text-white">
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Display error */}
            {error && <p className="text-sm text-red-500">{error}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
