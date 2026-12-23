"use client";
import { Avatar } from "@/ui/ds";
import { usePresence } from "@/lib/store/usePresenceStore";

// The person's picture with their status dot (chat header)
export function PresenceAvatar({ userId, src, size = "md" }: { userId?: string; src?: string | null; size?: "sm" | "md" | "lg" }) {
  const { status } = usePresence(userId);
  return <Avatar src={src} size={size} status={status} />;
}

// "Active now · Figma Designer", "Active 3h ago · @maya", or just the role when nothing is known
export function PresenceLine({ userId, detail, lastMessageAt }: { userId?: string; detail?: string; lastMessageAt?: string | null }) {
  const { text } = usePresence(userId, lastMessageAt || undefined);
  const parts = [text, detail].filter(Boolean);
  return <p className="truncate text-sm text-white/60">{parts.join(" · ")}</p>;
}
