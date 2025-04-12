"use client";

import { useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { useKanbanStore } from "../zustand/kanban";
import { deleteKanbanColumnDirect } from "@/lib/api/kanban-direct";

interface RealtimePayload {
  new: {
    id?: number;
    board_id?: number;
    [key: string]: any;
  };
  old?: any;
  eventType: string;
}

interface InitKanbanProps {
  channelId: string;
}

/**
 * Component to initialize Kanban board data
 * This component doesn't render anything visible but sets up the Kanban store
 * with the appropriate data for the current channel
 */
export default function InitKanban({ channelId }: InitKanbanProps) {
  const { createBoard, fetchBoard } = useKanbanStore();

  useEffect(() => {
    if (channelId) {
      createBoard(channelId);
    }
  }, [channelId, createBoard]);

  // Set up Supabase realtime subscriptions
  useEffect(() => {
    const setupRealtimeSubscriptions = async () => {
      const supabase = await createClient();
      
      // Subscribe to board changes
      const boardSubscription = supabase
        .channel('kanban-boards')
        .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'kanban_board' }, 
          (payload: RealtimePayload) => {
            // Refresh the board data when changes occur
            if (payload.new && payload.new.id) {
              fetchBoard(payload.new.id.toString());
            }
          }
        )
        .subscribe();
        
      // Subscribe to column changes
      const columnSubscription = supabase
        .channel('kanban-columns')
        .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'kanban_column' }, 
          (payload: RealtimePayload) => {
            // Refresh the board data when changes occur
            if (payload.new && payload.new.board_id) {
              fetchBoard(payload.new.board_id.toString());
            }
          }
        )
        .subscribe();
        
      // Subscribe to task changes
      const taskSubscription = supabase
        .channel('kanban-tasks')
        .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'kanban_task' }, 
          (payload: RealtimePayload) => {
            // Refresh the board data when changes occur
            if (payload.new && payload.new.board_id) {
              fetchBoard(payload.new.board_id.toString());
            }
          }
        )
        .subscribe();
        
      // Subscribe to tag changes
      const tagSubscription = supabase
        .channel('kanban-tags')
        .on('postgres_changes', 
          { event: '*', schema: 'public', table: 'kanban_tag' }, 
          (payload: RealtimePayload) => {
            // Refresh the board data when changes occur
            if (payload.new && payload.new.board_id) {
              fetchBoard(payload.new.board_id.toString());
            }
          }
        )
        .subscribe();
      
      // Cleanup function to unsubscribe when component unmounts
      return () => {
        supabase.removeChannel(boardSubscription);
        supabase.removeChannel(columnSubscription);
        supabase.removeChannel(taskSubscription);
        supabase.removeChannel(tagSubscription);
      };
    };
    
    setupRealtimeSubscriptions();
  }, [fetchBoard]);

  return null;
}
