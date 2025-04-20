import { useEffect, useState } from 'react';
import { createClient } from "@/utils/supabase/client";
import { motion } from "framer-motion";
import { Tooltip } from '@heroui/react';

export default function MessageReactions({ message_id , isSender }) {
  const [reactions, setReactions] = useState({});
  const [userProfiles, setUserProfiles] = useState({});
  const supabase = createClient();

  useEffect(() => {
    // Fetch initial reactions
    fetchReactions();

    // Subscribe to message changes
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
      // Group reactions by emoji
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


return (
    <div 
    className="flex flex-wrap gap-1 translate-y-1"
    style={isSender ? { flexDirection: "row-reverse", marginRight: "4px" } : {marginLeft: "4px"}}
    >
        {Object.entries(reactions).map(([emoji, users]) => (
        <Tooltip 
          className={`flex items-center bg-blackLighter rounded-xl px-2 py-1 text-sm cursor-pointer text-white`}
          key={emoji}
          content={getUsernames(users)}
          delay={0}
          closeDelay={0}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`flex items-center backdrop-blur-md ${isSender ? "bg-blackLighter/25" : "bg-blue-200/25"} rounded-full px-2 py-1 text-sm cursor-pointer`}
          >
            <span>{emoji}</span>
            <span className="ml-1 text-xs text-white/75">{users.length}</span>
          </motion.div>
        </Tooltip>
      ))}
    </div>
  );
}