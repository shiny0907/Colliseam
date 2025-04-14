"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useUser, useProfile } from "@/lib/store/zustand/user";
import { formatDistanceToNow } from "date-fns";
import { FiX, FiSend, FiTrash, FiCornerDownRight, FiMessageSquare } from "react-icons/fi";
import { BlackLightInput } from "@/ui/standards/Inputs";
import { BlueLoadingSpinner } from "@/ui/Loading";
import { Comment } from "@/lib/api/posts/comments";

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

      // Replace with your actual API call to fetch comments
      const response = await fetch(`/api/posts/${postId}/comments`);

      if (!response.ok) {
        throw new Error("Failed to fetch comments");
      }

      const data = await response.json();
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

      // If this is a reply, add it to the parent's replies
      if (replyTo) {
        // Clone the current comments deeply to avoid mutating state directly
        const updatedComments = [...comments];

        // Find the parent comment in the top-level comments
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

        // Add the reply to the parent's replies
        findAndAddReply(updatedComments, optimisticComment);
        setComments(updatedComments);
      } else {
        // This is a top-level comment, add it to the comments array
        setComments((prev) => [...prev, optimisticComment]);
      }

      setNewComment("");
      setReplyTo(null);

      // Replace with your actual API call to add a comment
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: newComment,
          parentId,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to post comment");
      }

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
    if (!user) return;

    // Store original comments for restoration if needed
    const originalComments = JSON.parse(JSON.stringify(comments));
    try {
      // Optimistic update - remove the comment
      setComments((prev) => {
        const removeComment = (comments: Comment[]): Comment[] => {
          return comments.filter((comment) => {
            if (comment.id === commentId) {
              return false;
            }
            if (comment.replies && comment.replies.length > 0) {
              comment.replies = removeComment(comment.replies);
            }
            return true;
          });
        };

        return removeComment(prev);
      });

      // Replace with your actual API call to delete a comment
      const response = await fetch(`/api/posts/${postId}/comments/${commentId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete comment");
      }
    } catch (err) {
      console.error("Error deleting comment:", err);
      setError("Failed to delete comment. Please try again.");

      // Restore the original comments if deletion failed
      setComments(originalComments);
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
          <div key={comment.id}>
            {/* Comment */}
            <div
              className={`rounded-lg border border-blackLighter bg-blackLight p-3 ${
                comment.id.startsWith("temp-") ? "opacity-50" : ""
              } ${level > 0 ? `ml-${Math.min(level * 4, 12)}` : ""}`}
              style={{
                marginLeft: level > 0 ? `${Math.min(level * 16, 48)}px` : "0",
              }}
            >
              <div className="flex items-start justify-between">
                {/* User info */}
                <div className="flex items-start space-x-3">
                  <Link href={`/profile/${comment.author?.username}`}>
                    <div className="relative h-8 w-8 overflow-hidden rounded-full border border-gray-600">
                      {comment.author?.avatar_url ? (
                        <Image
                          src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${comment.author.avatar_url}`}
                          alt={comment.author.username}
                          fill
                          sizes="32px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gray-700">
                          <span className="text-xs text-white">{comment.author?.username?.[0]?.toUpperCase() || "?"}</span>
                        </div>
                      )}
                    </div>
                  </Link>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <Link href={`/profile/${comment.author?.username}`} className="font-medium text-white hover:underline">
                        {comment.author?.username}
                      </Link>
                      <span className="text-xs text-gray-400">• {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}</span>
                    </div>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-300">{comment.content}</p>

                    {/* Reply button */}
                    {user && !comment.id.startsWith("temp-") && comment.reply_level < 3 && (
                      <button
                        onClick={() => handleReply(comment)}
                        className="mt-2 flex items-center space-x-1 text-xs text-gray-400 hover:text-primary"
                      >
                        <FiCornerDownRight className="text-gray-400" />
                        <span>Reply</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Actions */}
                {user && user.id === comment.user_id && !comment.id.startsWith("temp-") && (
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="rounded p-1 text-gray-400 hover:bg-gray-800 hover:text-red-400"
                      title="Delete comment"
                    >
                      <FiTrash size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Render replies recursively */}
            {comment.replies && comment.replies.length > 0 && <div className="mt-2">{renderComments(comment.replies, level + 1)}</div>}
          </div>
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
