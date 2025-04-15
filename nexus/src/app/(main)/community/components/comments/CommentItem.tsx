import Image from "next/image";
import Link from "next/link";
import ReactTimeAgo from "react-timeago";
import { Comment } from "@/lib/api/posts/comments";
import { FiCornerDownRight, FiTrash } from "react-icons/fi";
import { useUser } from "@/lib/store/zustand/user";

interface CommentItemProps {
  comment: Comment;
  level: number;
  onReply: (comment: Comment) => void;
  onDelete: (commentId: string) => void;
  showReplies?: boolean;
  renderReplies?: (comments: Comment[], level: number) => React.ReactNode;
}

export default function CommentItem({ 
  comment, 
  level, 
  onReply, 
  onDelete, 
  showReplies = true,
  renderReplies 
}: CommentItemProps) {
  const { user } = useUser();
  const isTemporary = comment.id.startsWith("temp-");
  
  return (
    <div key={comment.id} className="flex flex-col space-y-2">
      <div
        className={`rounded-lg border border-blackLighter bg-blackLight p-3 ${
          isTemporary ? "opacity-50" : ""
        }`}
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
                    alt={comment.author?.username || "Your avatar"}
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
                <span className="text-xs text-gray-400">
                  <ReactTimeAgo date={comment.created_at} />
                </span>
              </div>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm text-gray-300">{comment.content}</p>

              {/* Reply button */}
              {user && !isTemporary && comment.reply_level < 3 && (
                <button
                  onClick={() => onReply(comment)}
                  className="mt-2 flex items-center space-x-1 text-xs text-gray-400 hover:text-primary"
                >
                  <FiCornerDownRight size={12} />
                  <span>Reply</span>
                </button>
              )}
            </div>
          </div>
          
          {/* Actions */}
          {user && user.id === comment.user_id && !isTemporary && (
            <div className="flex space-x-1">
              <button 
                onClick={() => onDelete(comment.id)}
                className="rounded p-1 text-gray-400 hover:bg-gray-800 hover:text-red-400"
                title="Delete comment"
              >
                <FiTrash size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Render replies if available */}
      {showReplies && comment.replies && comment.replies.length > 0 && renderReplies && (
        <div className="mt-2">
          {renderReplies(comment.replies, level + 1)}
        </div>
      )}
    </div>
  );
}
