"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

// components
import { Hash, X } from "lucide-react";
import { PostInput, ContentBlock } from "@/ui/standards/Inputs";
import { avatarUrl } from "@/ui/ds";
//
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
    <div className="ds-card flex gap-3 p-4 md:gap-4 md:p-5">
      <img src={avatarUrl(avatar_url)} alt="" className="hidden size-10 shrink-0 rounded-full bg-blackLight object-cover sm:block" />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <PostInput
          value={contentBlocks}
          onChange={setContentBlocks}
          placeholder="Share what you are building..."
          className="w-full"
          maxHeight="250px"
          footer={
            <>
              {tags.map((tag) => (
                <span key={tag} className="ds-tag gap-1 pr-1.5">
                  #{tag}
                  <button onClick={() => removeTag(tag)} className="rounded-full p-0.5 hover:bg-primary/30" aria-label={`Remove ${tag}`}>
                    <X size={12} strokeWidth={2.5} />
                  </button>
                </span>
              ))}
              {isTagInputVisible ? (
                <input
                  autoFocus
                  type="text"
                  placeholder="Tag name, then Enter"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") addTag();
                    if (e.key === "Escape") setIsTagInputVisible(false);
                  }}
                  onBlur={() => {
                    addTag();
                    setIsTagInputVisible(false);
                  }}
                  className="h-7 w-40 rounded-full border border-blackLighter bg-black px-3 text-xs text-white outline-none placeholder:text-white/40 focus:border-primary/60"
                />
              ) : (
                <button onClick={() => setIsTagInputVisible(true)} className="ds-chip transition-colors hover:bg-blackLighter hover:text-white">
                  <Hash size={12} strokeWidth={2} /> {tags.length ? "Add tag" : "Add a tag"}
                </button>
              )}
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || contentBlocks.length === 0 || tags.length === 0}
                className="ds-btn ds-btn-primary ds-btn-sm ml-auto px-4"
                title={tags.length === 0 ? "Add at least one tag" : undefined}
              >
                {isSubmitting ? "Posting..." : "Post"}
              </button>
            </>
          }
        />
        {error && <p className="text-sm text-[#FF8080]">{error}</p>}
      </div>
    </div>
  );
}
