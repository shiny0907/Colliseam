import { useState } from 'react';
import EmojiPicker from 'emoji-picker-react';
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { EmojiIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons";

const REACTIONS = [
  "1f44d", // 👍 thumbs up
  "2764-fe0f", // ❤️ heart
  "1f602", // 😂 joy
  "1f62e", // 😮 surprised
  "1f622", // 😢 cry
  "1f621", // 😡 angry
];

export default function EmojiReaction({ message_id }) {
  const [showPicker, setShowPicker] = useState(false);
  const user = useUser.getState().user;
  const supabase = createClient();

  const handleReaction = async (emojiData) => {
    if (!user) return;

    try {
      // First get the current message to access its attachments
      const { data: messageData, error: fetchError } = await supabase
        .from('chat_messages')
        .select('attachments')
        .eq('id', message_id)
        .single();

      if (fetchError) throw fetchError;

      // Get current reactions or initialize empty array
      const currentAttachments = messageData?.attachments || {};
      const currentReactions = currentAttachments.reactions || [];

      // Check if user already reacted with this emoji
      const existingReactionIndex = currentReactions.findIndex(
        r => r.user_id === user.id && r.emoji === emojiData.emoji
      );

      let updatedReactions;
      if (existingReactionIndex > -1) {
        // Remove reaction if it already exists
        updatedReactions = currentReactions.filter((_, index) => index !== existingReactionIndex);
      } else {
        // Add new reaction
        updatedReactions = [...currentReactions, {
          user_id: user.id,
          emoji: emojiData.emoji,
          created_at: new Date().toISOString()
        }];
      }

      // Update the message with new reactions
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
            e.stopPropagation(); // Prevent event bubbling to the parent div
            setShowPicker(!showPicker);
        }}
        className="rounded-full p-1"
        >
        <EmojiIcon className="h-4 w-4 text-white opacity-75 hover:opacity-100" />
        </button>
      
      <AnimatePresence>
        {showPicker && (
          <motion.div
            className="absolute bottom-8 right-0 z-[500]"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.15 }}
          >
            <EmojiPicker
                className="z-[500] translate-x-[45%]"
                onEmojiClick={handleReaction}
                reactionsDefaultOpen={true}
                reactions={REACTIONS}
                theme="dark"
                emojiStyle="native"
                width={280}
                height={40}
                allowExpandReactions={false}
                skinTonesDisabled={true}
                onReactionClick={handleReaction}
                lazyLoadEmojis={true}
                previewConfig={{ showPreview: false }}
                searchDisabled={true}
                suggestedEmojisMode={null}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}