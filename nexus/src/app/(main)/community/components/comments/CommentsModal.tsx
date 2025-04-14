"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useUser } from "@/lib/store/zustand/user";
import { useProfile } from "@/lib/store/zustand/user";
import { FiX, FiSend, FiMessageSquare, FiCornerDownRight } from "react-icons/fi";
import { BlackLightInput } from "@/ui/standards/Inputs";
import { BlueLoadingSpinner } from "@/ui/Loading";
import { Comment } from "@/lib/api/posts/comments-client";
import { getPostComments, createComment, deleteComment } from "@/lib/api/posts/comments-client";
import ReactTimeAgo from "react-timeago";
import CommentItem from "@/app/(main)/community/components/comments/CommentItem";

export default function CommentsModal({ onClose, postId }: { onClose: () => void; postId: string }) {
  const { user } = useUser();
  const { profile } = useProfile();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<Comment | null>(null);
  const commentInputRef = useRef<HTMLInputElement>(null);
  const commentsContainerRef = useRef<HTMLDivElement>(null);

  // Fetch comments when component mounts
  useEffect(() => {
    fetchComments();
  }, [postId]);

  // Auto-focus the comment input when modal opens
  useEffect(() => {
    if (commentInputRef.current) {
      commentInputRef.current.focus();
    }
  }, []);

  // Set focus to comment input when replying to a comment
  useEffect(() => {
    if (replyTo && commentInputRef.current) {
      commentInputRef.current.focus();
    }
  }, [replyTo]);

  // Scroll to bottom when new comments are added
  useEffect(() => {
    if (commentsContainerRef.current) {
      commentsContainerRef.current.scrollTop = commentsContainerRef.current.scrollHeight;
    }
  }, [comments]);

  // Fetch comments for the post
  const fetchComments = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Use the client-side function instead of a fetch call
      const data = await getPostComments(postId);
      setComments(data);
    } catch (err) {
      console.error("Error fetching comments:", err);
      setError("Could not load comments. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Submit a new comment
  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setError("You must be logged in to comment");
      return;
    }

    if (!newComment.trim()) {
      return;
    }

    try {
      setIsSubmitting(true);

      const parentId = replyTo ? replyTo.id : null;
      const replyLevel = replyTo ? Math.min(replyTo.reply_level + 1, 3) : 0;

      // Optimistic update
      const optimisticComment: Comment = {
        id: `temp-${Date.now()}`,
        content: newComment,
        created_at: new Date().toISOString(),
        user_id: user.id,
        post_id: postId,
        parent_id: parentId,
        reply_level: replyLevel,
        author: {
          username: profile?.username || "",
          avatar_url: profile?.avatar_url || "",
          full_name: profile?.full_name || undefined,
        },
        replies: [],
      };

      // Add the comment to our local state first for optimistic UI
      if (replyTo) {
        setComments((prevComments) => {
          // Create a deep copy of the previous comments
          const updatedComments = JSON.parse(JSON.stringify(prevComments));
          const findAndAddReply = (commentsArr: Comment[], reply: Comment): boolean => {
            for (let i = 0; i < commentsArr.length; i++) {
              const comment = commentsArr[i];

              // If this is the parent, add the reply to its replies
              if (comment.id === reply.parent_id) {
                comment.replies = [...(comment.replies || []), reply];
                return true;
              }

              // If not, check its replies recursively
              if (comment.replies && comment.replies.length > 0) {
                if (findAndAddReply(comment.replies, reply)) {
                  return true;
                }
              }
            }
            return false;
          };

          findAndAddReply(updatedComments, optimisticComment);
          return updatedComments;
        });
      } else {
        setComments((prevComments) => [...prevComments, optimisticComment]);
      }

      // Reset input field
      setNewComment("");
      if (replyTo) {
        setReplyTo(null);
      }

      // Actually submit the comment using client-side function
      const createdComment = await createComment(
        postId,
        newComment.trim(),
        parentId
      );

      // Fetch the updated comments
      fetchComments();
    } catch (err) {
      console.error("Error posting comment:", err);
      setError("Failed to post your comment. Please try again.");

      // Remove the optimistic comment if it failed
      setComments((prev) => {
        const removeOptimisticComment = (comments: Comment[]): Comment[] => {
          return comments.filter((comment) => {
            if (comment.id.startsWith("temp-")) {
              return false;
            }
            if (comment.replies && comment.replies.length > 0) {
              comment.replies = removeOptimisticComment(comment.replies);
            }
            return true;
          });
        };

        return removeOptimisticComment(prev);
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete a comment
  const handleDeleteComment = async (commentId: string) => {
    try {
      // First, optimistically remove the comment from the UI
      const originalComments = [...comments];
      
      const removeComment = (comments: Comment[]): Comment[] => {
        return comments
          .filter((comment) => comment.id !== commentId)
          .map((comment) => ({
            ...comment,
            replies: comment.replies ? removeComment(comment.replies) : [],
          }));
      };
      
      setComments(removeComment(comments));
      
      // Then make the API call to delete it
      const success = await deleteComment(commentId);
      
      if (!success) {
        // If the API call fails, restore the original comments state
        setComments(originalComments);
        console.error("Failed to delete comment");
      }
    } catch (error) {
      console.error("Error deleting comment:", error);
    }
  };

  // Start replying to a comment
  const handleReply = (comment: Comment) => {
    setReplyTo(comment);
    // Focus the input
    if (commentInputRef.current) {
      commentInputRef.current.focus();
    }
    // Scroll to the comment input
    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: "smooth",
    });
  };

  // Cancel replying to a comment
  const handleCancelReply = () => {
    setReplyTo(null);
  };

  // Recursive function to render comments
  const renderComments = (comments: Comment[], level = 0) => {
    if (!comments || comments.length === 0) return null;

    return (
      <>
        {comments.map((comment) => (
          <CommentItem
            key={comment.id}
            comment={comment}
            level={level}
            onReply={handleReply}
            onDelete={handleDeleteComment}
            renderReplies={renderComments}
          />
        ))}
      </>
    );
  };

  return (
    <div className="no-scrollbar flex h-screen max-h-[80vh] w-full flex-col overflow-x-hidden rounded-2xl border border-blackLighter bg-black text-white">
      {/* Header */}
      <div className="sticky top-0 flex items-center justify-between border-b border-blackLighter bg-black p-4">
        <h1 className="text-xl font-bold">Comments</h1>
        <button onClick={onClose} className="rounded-full p-2 text-gray-400 hover:bg-gray-800 hover:text-white">
          <FiX size={20} />
        </button>
      </div>

      {/* Comments list */}
      <div ref={commentsContainerRef} className="flex-1 overflow-y-auto p-4">
        {isLoading && comments.length === 0 ? (
          <div className="flex h-40 items-center justify-center">
            <BlueLoadingSpinner />
          </div>
        ) : error && comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <p className="text-red-400">{error}</p>
            <button onClick={fetchComments} className="mt-2 rounded-full bg-gray-800 px-4 py-2 text-sm hover:bg-gray-700">
              Try Again
            </button>
          </div>
        ) : comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <FiMessageSquare size={40} className="mb-4 text-gray-600" />
            <p className="text-lg text-gray-400">No comments yet</p>
            <p className="mt-2 text-sm text-gray-500">Be the first to share your thoughts!</p>
          </div>
        ) : (
          <div className="space-y-4">{renderComments(comments)}</div>
        )}
      </div>

      {/* Comment input */}
      <div className="sticky bottom-0 border-t border-blackLighter bg-black p-3">
        {/* Reply indicator */}
        {replyTo && (
          <div className="mb-2 flex items-center justify-between rounded-md bg-gray-800 p-2 text-sm">
            <div className="flex items-center space-x-2">
              <FiCornerDownRight className="text-gray-400" />
              <span className="text-gray-300">
                Replying to <span className="font-medium text-primary">{replyTo.author?.username}</span>
              </span>
            </div>
            <button onClick={handleCancelReply} className="rounded-full p-1 text-gray-400 hover:text-white">
              <FiX size={14} />
            </button>
          </div>
        )}

        <form onSubmit={handleSubmitComment} className="flex items-center space-x-3">
          <div className="relative h-8 w-8 overflow-hidden rounded-full border border-gray-600">
            {profile?.avatar_url ? (
              <Image
                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${profile.avatar_url}`}
                alt={profile?.username || "Your avatar"}
                fill
                sizes="32px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gray-700">
                <span className="text-xs text-white">{profile?.username?.[0]?.toUpperCase() || "?"}</span>
              </div>
            )}
          </div>

          <BlackLightInput
            ref={commentInputRef}
            type="text"
            value={newComment}
            onChange={(e: any) => setNewComment(e.target.value)}
            placeholder={replyTo ? `Reply to ${replyTo.author?.username}...` : "Add a comment..."}
            disabled={isSubmitting || !user}
            className="flex-1 rounded-full border border-blackLighter bg-blackLight px-4 py-2 text-sm"
          />

          <button
            type="submit"
            disabled={isSubmitting || !newComment.trim() || !user}
            className="rounded-full bg-primary p-2 text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/50 border-t-white" /> : <FiSend size={16} />}
          </button>
        </form>

        {!user && (
          <p className="mt-2 text-center text-xs text-gray-400">
            <Link href="/login" className="text-primary hover:underline">
              Sign in
            </Link>{" "}
            to join the conversation
          </p>
        )}
      </div>
    </div>
  );
}
