"use client";
import Link from "next/link";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import PostRenderer from "@/app/(main)/community/components/post/PostRenderer";
import { useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { Upvote, Comment, Share, Bookmark } from "@/app/(main)/ui/components/postIcons";
import { togglePostLike, togglePostBookmark } from "@/lib/api/posts/interactions";
import { useUser } from "@/lib/store/zustand/user";
import ReactTimeago from "react-timeago";
import CommentsModal from "@/app/(main)/community/components/comments/CommentsModal";
import { Modal, ModalContent, useDisclosure } from "@heroui/react";

interface FeedPost {
  id: string;
  title: string;
  created_at: string;
  author: {
    username: string;
    avatar_url: string | null;
    full_name: string | null;
  };
  contentBlocks: Array<{
    id: string;
    type: "text" | "image";
    content: string;
    position: number;
  }>;
  like_count?: number;
  comment_count?: number;
  bookmark_count?: number;
  share_count?: number;
  has_liked?: boolean;
  has_bookmarked?: boolean;
}

export default function PostItem({ post, className }: { post: FeedPost; className?: string }) {
  const { user } = useUser();
  const [expanded, setExpanded] = useState(false);
  const [upvoted, setUpvoted] = useState(post.has_liked || false);
  const [bookmarked, setBookmarked] = useState(post.has_bookmarked || false);

  // Track local counts to handle optimistic UI updates
  const [likeCount, setLikeCount] = useState(post.like_count || 0);
  const [isLikeLoading, setIsLikeLoading] = useState(false);
  const [isBookmarkLoading, setIsBookmarkLoading] = useState(false);

  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  // Handle upvote with optimistic UI update and API call
  const handleUpvote = async () => {
    if (!user || isLikeLoading) return;

    const newUpvoteState = !upvoted;
    setUpvoted(newUpvoteState);

    // Optimistic update for like count
    setLikeCount((prev) => (newUpvoteState ? prev + 1 : Math.max(0, prev - 1)));

    // Make API call to update like status in database
    setIsLikeLoading(true);
    try {
      const result = await togglePostLike(post.id, user.id, newUpvoteState);

      if (!result.success) {
        // Revert optimistic update if API call fails
        setUpvoted(!newUpvoteState);
        setLikeCount((prev) => (!newUpvoteState ? prev + 1 : Math.max(0, prev - 1)));
      } else {
        // Use the server's count to ensure accuracy
        setLikeCount(result.likeCount);
      }
    } catch (error) {
      console.error("Error updating post like:", error);
      // Revert optimistic update if API call fails
      setUpvoted(!newUpvoteState);
      setLikeCount((prev) => (!newUpvoteState ? prev + 1 : Math.max(0, prev - 1)));
    } finally {
      setIsLikeLoading(false);
    }
  };

  // Handle bookmark with optimistic UI update and API call
  const handleBookmark = async () => {
    if (!user || isBookmarkLoading) return;

    const newBookmarkState = !bookmarked;
    setBookmarked(newBookmarkState);

    // Make API call to update bookmark status in database
    setIsBookmarkLoading(true);
    try {
      const result = await togglePostBookmark(post.id, user.id, newBookmarkState);

      if (!result.success) {
        // Revert optimistic update if API call fails
        setBookmarked(!newBookmarkState);
      }
    } catch (error) {
      console.error("Error updating post bookmark:", error);
      // Revert optimistic update if API call fails
      setBookmarked(!newBookmarkState);
    } finally {
      setIsBookmarkLoading(false);
    }
  };

  // Handle comment click
  const handleCommentClick = () => {
    onOpen();
  };

  // Extract tags from post title and content
  const extractTags = (): string[] => {
    const commonWords = new Set([
      "the",
      "and",
      "a",
      "an",
      "in",
      "on",
      "at",
      "to",
      "for",
      "with",
      "by",
      "of",
      "is",
      "are",
      "was",
      "were",
      "be",
      "been",
      "being",
      "this",
      "that",
      "these",
      "those",
      "i",
      "you",
      "he",
      "she",
      "it",
      "we",
      "they",
      "my",
      "your",
      "his",
      "her",
      "its",
      "our",
      "their",
      "from",
      "have",
      "has",
    ]);

    // Get words from title
    const titleWords = post.title
      .toLowerCase()
      .replace(/[^\w\s]/g, "") // Remove punctuation
      .split(/\s+/) // Split by whitespace
      .filter((word) => word.length > 3 && !commonWords.has(word));

    // Get words from the first text content block (if exists)
    let contentWords: string[] = [];
    const firstTextBlock = post.contentBlocks.find((block) => block.type === "text");
    if (firstTextBlock) {
      contentWords = firstTextBlock.content
        .toLowerCase()
        .replace(/```[\s\S]*?```/g, "") // Remove code blocks
        .replace(/[^\w\s]/g, "") // Remove punctuation
        .split(/\s+/) // Split by whitespace
        .filter((word) => word.length > 3 && !commonWords.has(word));
    }

    // Combine and deduplicate words
    const allWords = [...new Set([...titleWords, ...contentWords])];

    // Find tech-related words for better tags
    const techKeywords = [
      "react",
      "javascript",
      "typescript",
      "node",
      "html",
      "css",
      "nextjs",
      "vue",
      "angular",
      "database",
      "api",
      "frontend",
      "backend",
      "fullstack",
      "web",
      "app",
      "mobile",
      "ui",
      "ux",
      "design",
      "code",
      "programming",
      "developer",
      "software",
      "website",
      "server",
      "client",
      "cloud",
      "github",
      "git",
      "devops",
      "aws",
      "azure",
      "deployment",
      "docker",
      "kubernetes",
      "supabase",
      "firebase",
      "auth",
      "authentication",
      "state",
      "components",
      "hooks",
      "redux",
    ];

    // Prioritize tech keywords from our content
    const techTags = allWords.filter((word) => techKeywords.includes(word));

    // If we have at least 2 tech tags, use those, otherwise use the first few words
    if (techTags.length >= 2) {
      return techTags.slice(0, 4);
    } else {
      // Combine tech tags with other significant words
      return [...techTags, ...allWords.filter((word) => !techTags.includes(word))].slice(0, 4);
    }
  };

  const tags = extractTags();

  // Find code blocks if any
  const hasCodeBlock = post.contentBlocks.some((block) => block.type === "text" && block.content.includes("```"));

  return (
    <>
      <div className={`shrink-0 overflow-hidden rounded-xl border border-blackLighter bg-[#151515] ${className}`}>
        {/* Post Header - Author Info */}
        <div className="flex items-center gap-3 p-5">
          <Link href={`/profile/${post.author.username}`}>
            <div className="relative h-10 w-10 overflow-hidden rounded-full border border-blackLighter">
              <Image
                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${post.author.avatar_url}`}
                alt={post.author.username}
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
          </Link>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <Link href={`/profile/${post.author.username}`} className="font-semibold text-white hover:underline">
                {post.author.username}
              </Link>
            </div>
            <span className="text-xs font-medium text-white/50">
              <ReactTimeago date={post.created_at} />
            </span>
          </div>
          <div className="flex items-center gap-2"></div>
        </div>

        {/* Post Main Content */}
        <div className="px-5">
          <div className={`${expanded ? "" : "relative max-h-96 overflow-hidden"}`}>
            <h1 className="font-semibold text-white">{post.title}</h1>
            <PostRenderer contentBlocks={post.contentBlocks} />

            {/* Show gradient overlay and Read All button if content is long */}
            {!expanded && hasCodeBlock && (
              <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-blackLight to-transparent"></div>
            )}
          </div>

          {/* Read All button for long content */}
          {hasCodeBlock && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex w-full items-center justify-center gap-2 border-t border-gray-800 py-3 text-sm text-gray-300 transition-colors hover:bg-gray-900"
            >
              {expanded ? "Show Less" : "Read All"}
              <FiChevronDown className={`${expanded ? "rotate-180" : ""} transition-transform`} />
            </button>
          )}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 px-5">
          {tags.map((tag, index) => (
            <Link key={index} href={`/tag/${tag}`} className="rounded-full bg-primary/15 px-2.5 py-1.5 text-xs text-primary hover:bg-primary/50">
              {tag}
            </Link>
          ))}
        </div>

        {/* Post Actions */}
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-5 text-white/75">
            <button
              className={`group flex items-center gap-0.5 rounded-full bg-blackLight px-3 py-2 hover:bg-primary/15 ${!user ? "cursor-not-allowed opacity-50" : ""}`}
              onClick={handleUpvote}
              disabled={!user || isLikeLoading}
            >
              <Upvote upvoteState={upvoted} size="20px" />
              <span className={`text-sm ${upvoted ? "px-1 text-primary" : "px-1 text-white/75 group-hover:text-primary"}`}>
                {likeCount > 0 ? likeCount.toLocaleString() : "0"}
              </span>
            </button>
            <button className="group flex items-center gap-0.5 rounded-full bg-blackLight px-3 py-2 hover:bg-primary/15" onClick={handleCommentClick}>
              <Comment size="20px" />
              <span className="px-1 text-sm text-white/75 group-hover:text-primary">
                {post.comment_count ? post.comment_count.toLocaleString() : "0"}
              </span>
            </button>
            <button className="group flex items-center gap-0.5 rounded-full bg-blackLight px-3 py-2 hover:bg-primary/15">
              <Share size="20px" />
              <span className="px-1 text-sm text-white/75 group-hover:text-primary">
                {post.share_count ? post.share_count.toLocaleString() : "0"}
              </span>
            </button>
          </div>

          {/* Bookmark button */}
          <button
            className={`group flex items-center rounded-full bg-blackLight px-2 py-2 hover:bg-primary/15 ${!user ? "cursor-not-allowed opacity-50" : ""}`}
            onClick={handleBookmark}
            disabled={!user || isBookmarkLoading}
          >
            <Bookmark bookmarkState={bookmarked} size="20px" />
          </button>
        </div>
      </div>

      <Modal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        size="2xl"
        hideCloseButton
        isDismissable={false}
        scrollBehavior="inside"
        classNames={{
          backdrop: "bg-black/50 backdrop-blur-sm",
          base: "bg-transparent shadow-none",
        }}
      >
        <ModalContent>{(onClose) => <CommentsModal onClose={onClose} postId={post.id} />}</ModalContent>
      </Modal>
    </>
  );
}
