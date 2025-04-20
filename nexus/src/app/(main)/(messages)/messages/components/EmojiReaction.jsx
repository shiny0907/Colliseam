import { useState } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { EmojiIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons";

const REACTIONS = ["👍", "👎", "❤️", "😂", "😮", "😢", "😡"];

export default function EmojiReaction({ message_id }) {
  const [showPicker, setShowPicker] = useState(false);
  const user = useUser.getState().user;
  const supabase = createClient();

  const handleReaction = async (emoji) => {
    if (!user) return;

    try {
      const { data: messageData, error: fetchError } = await supabase
        .from('chat_messages')
        .select('attachments')
        .eq('id', message_id)
        .single();

      if (fetchError) throw fetchError;

      const currentAttachments = messageData?.attachments || {};
      const currentReactions = currentAttachments.reactions || [];

      const existingReactionIndex = currentReactions.findIndex(
        r => r.user_id === user.id && r.emoji === emoji
      );

      let updatedReactions;
      if (existingReactionIndex > -1) {
        updatedReactions = currentReactions.filter((_, index) => index !== existingReactionIndex);
      } else {
        updatedReactions = [...currentReactions, {
          user_id: user.id,
          emoji: emoji,
          created_at: new Date().toISOString()
        }];
      }

      const { error: updateError } = await supabase
        .from('chat_messages')
        .update({
          attachments: {
            ...currentAttachments,
            reactions: updatedReactions
          }
        })
        .eq('id', message_id);

      if (updateError) throw updateError;
      setShowPicker(false);
    } catch (error) {
      console.error('Error updating reaction:', error);
    }
  };

  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation();
          setShowPicker(!showPicker);
        }}
        className="rounded-full p-1"
      >
        <EmojiIcon className="h-4 w-4 text-white opacity-75 hover:opacity-100" />
      </button>

      <AnimatePresence>
        {showPicker && (
          <motion.div
            className="absolute bottom-8 -left-28 z-[500] bg-gray-800 rounded-full p-2 flex space-x-2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.15 }}
          >
            {REACTIONS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleReaction(emoji)}
                className="text-xl scale-125 hover:scale-150 transition-transform"
              >
                {emoji}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
