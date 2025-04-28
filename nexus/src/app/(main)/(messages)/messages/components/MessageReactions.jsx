import { useEffect, useState } from 'react';
import { createClient } from "@/utils/supabase/client";
import { motion } from "framer-motion";
import { Tooltip } from '@heroui/react';
import { useUser } from "@/lib/store/zustand/user";

export default function MessageReactions({ message_id, isSender }) {
  const [reactions, setReactions] = useState({});
  const [userProfiles, setUserProfiles] = useState({});
  const supabase = createClient();
  const user = useUser(state => state.user);

  useEffect(() => {
    fetchReactions();
    const channel = supabase
      .channel(`message-${message_id}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'chat_messages',
        filter: `id=eq.${message_id}`
      }, () => {
        fetchReactions();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [message_id]);

  const fetchReactions = async () => {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('attachments')
      .eq('id', message_id)
      .single();

    if (!error && data?.attachments?.reactions) {
      // Group reactions
      const grouped = data.attachments.reactions.reduce((acc, reaction) => {
        acc[reaction.emoji] = (acc[reaction.emoji] || []).concat(reaction.user_id);
        return acc;
      }, {});
      setReactions(grouped);

      // Fetch usernames for all users who reacted
      const uniqueUserIds = [...new Set(data.attachments.reactions.map(r => r.user_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, username')
        .in('id', uniqueUserIds);

      if (profiles) {
        const profileMap = profiles.reduce((acc, profile) => {
          acc[profile.id] = profile.username;
          return acc;
        }, {});
        setUserProfiles(profileMap);
      }
    }
  };

  const getUsernames = (userIds) => {
    return userIds
      .map(id => userProfiles[id])
      .filter(Boolean)
      .join(', ');
  };

  const handleReactionClick = async (emoji, users) => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from('chat_messages')
      .select('attachments')
      .eq('id', message_id)
      .single();
    
    if (error) {
      console.error("Error fetching message:", error);
      return;
    }
    
    const attachments = data.attachments || {};
    const currentReactions = attachments.reactions || [];
    
    const existingReactionIndex = currentReactions.findIndex(
      r => r.emoji === emoji && r.user_id === user.id
    );
    
    let newReactions;
    if (existingReactionIndex > -1) {
      newReactions = [
        ...currentReactions.slice(0, existingReactionIndex),
        ...currentReactions.slice(existingReactionIndex + 1)
      ];
    } else {
    
      newReactions = [
        ...currentReactions,
        { emoji, user_id: user.id, created_at: new Date().toISOString() }
      ];
    }
    
    const { error: updateError } = await supabase
      .from('chat_messages')
      .update({
        attachments: {
          ...attachments,
          reactions: newReactions
        }
      })
      .eq('id', message_id);
    
    if (updateError) {
      console.error("Error updating reactions:", updateError);
    }
  };

  return (
    <div 
      className="flex flex-wrap gap-1 translate-y-1"
      style={isSender ? { flexDirection: "row-reverse", marginRight: "4px" } : {marginLeft: "4px"}}
    >
      {Object.entries(reactions).map(([emoji, users]) => {
        const hasReacted = user && users.includes(user.id);
        
        return (
          <div key={emoji} className="relative">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`flex items-center backdrop-blur-md hover:bg-red-800/60
                ${isSender ? "bg-blackLighter/25" : "bg-blue-200/15"} 
                ${hasReacted ? "ring-1 ring-white/30" : ""}
                rounded-full px-2 py-1 text-sm cursor-pointer hover:bg-opacity-75`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleReactionClick(emoji, users);
              }}
              title={getUsernames(users)}
            >
              <span>{emoji}</span>
              <span className="ml-1 text-xs text-white/75">{users.length}</span>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}