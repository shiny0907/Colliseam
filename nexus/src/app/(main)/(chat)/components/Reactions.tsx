"use client";
import { useEffect, useRef, useState } from "react";
import { SmilePlus } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { ChatMessage, useMessage } from "@/lib/store/zustand/messages";

export const QUICK_EMOJIS = ["👍", "❤️", "😂", "😮", "🙌", "🔥"];

type Reaction = { user_id: string; emoji: string; created_at: string };
const reactionsOf = (m?: ChatMessage): Reaction[] => ((m?.attachments as any)?.reactions as Reaction[]) || [];

// Adds or removes your reaction, right away on screen, then saves it.
export function useToggleReaction() {
  const supabase = createClient();
  const user = useUser((s) => s.user);
  const updateMessageReactions = useMessage((s) => s.updateMessageReactions);

  return async (messageId: string, emoji: string) => {
    if (!user) return;
    const message = useMessage.getState().messages.find((m) => String(m.id) === String(messageId));
    if (!message) return;
    const before = reactionsOf(message);
    const mine = before.findIndex((r) => r.user_id === user.id && r.emoji === emoji);
    const after = mine >= 0 ? before.filter((_, i) => i !== mine) : [...before, { user_id: user.id, emoji, created_at: new Date().toISOString() }];
    updateMessageReactions(messageId, after);
    // Saved on the message itself, like the rest of the app does (attachments.reactions)
    const attachments = typeof message.attachments === "object" && message.attachments ? (message.attachments as Record<string, unknown>) : {};
    const { error } = await supabase
      .from("chat_messages")
      .update({ attachments: { ...attachments, reactions: after } as any })
      .eq("id", messageId);
    if (error) {
      console.error("Could not save reaction:", error);
      updateMessageReactions(messageId, before);
    }
  };
}

// The smile button in the hover bar: a row of quick emojis pops up above it.
export function QuickReact({ messageId, align = "left", onOpenChange }: { messageId: string; align?: "left" | "right"; onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const toggle = useToggleReaction();

  useEffect(() => onOpenChange?.(open), [open]);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOpen((o) => !o)}
        className={`flex size-8 items-center justify-center rounded-full transition-colors hover:bg-blackLight hover:text-white ${open ? "bg-blackLight text-white" : "text-white/60"}`}
        aria-label="React"
        title="React"
        aria-expanded={open}
      >
        <SmilePlus className="size-[18px]" strokeWidth={1.75} />
      </button>
      {open && (
        <div
          role="menu"
          className={`ds-panel-in absolute bottom-full z-30 mb-2 flex gap-0.5 rounded-full border border-blackLighter bg-[#1C1C1C] p-1 shadow-2xl ${align === "right" ? "right-0" : "left-0"}`}
        >
          {QUICK_EMOJIS.map((e) => (
            <button
              key={e}
              role="menuitem"
              type="button"
              onClick={() => {
                toggle(messageId, e);
                setOpen(false);
              }}
              className="flex size-9 items-center justify-center rounded-full text-xl transition-transform hover:scale-125 hover:bg-blackLight"
              aria-label={`React with ${e}`}
            >
              {e}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Pills under a message: emoji and count, yours outlined in blue. Click to add or remove yours.
export function ReactionPills({ message, mine, names }: { message: ChatMessage; mine: boolean; names: Record<string, string> }) {
  const user = useUser((s) => s.user);
  const toggle = useToggleReaction();
  const list = reactionsOf(message);
  if (!list.length) return null;

  const grouped = list.reduce<Record<string, string[]>>((acc, r) => {
    (acc[r.emoji] ||= []).push(r.user_id);
    return acc;
  }, {});

  return (
    <div className={`relative z-[1] -mt-2 flex flex-wrap gap-1 px-3 ${mine ? "justify-end" : ""}`}>
      {Object.entries(grouped).map(([emoji, users]) => {
        const reacted = !!user && users.includes(user.id);
        const who = users.map((id) => (id === user?.id ? "You" : names[id] || "Someone")).join(", ");
        return (
          <button
            key={emoji}
            type="button"
            onClick={() => toggle(String(message.id), emoji)}
            title={who}
            aria-label={`${emoji} ${users.length}, ${who}`}
            className={`flex h-7 min-w-7 items-center justify-center gap-1 rounded-full px-2 text-sm shadow-[0_0_0_2px_#000] transition-colors ${
              reacted ? "bg-[#1D2B46] text-white ring-1 ring-inset ring-primary hover:bg-[#24365A]" : "bg-[#262626] text-white/80 hover:bg-[#303030]"
            }`}
          >
            <span className="leading-none">{emoji}</span>
            {users.length > 1 && <span className="text-xs font-semibold">{users.length}</span>}
          </button>
        );
      })}
    </div>
  );
}
