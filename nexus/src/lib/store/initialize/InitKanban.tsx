"use client";

import { useEffect, useState } from "react";
import { useKanbanStore } from "../zustand/kanban";
import { toast } from "sonner";
import { useParams } from "next/navigation";

interface InitKanbanProps {
  channelId: string;
  initialData?: any;
  columns?: any[];
}

/**
 * Component to initialize Kanban board data
 * This component doesn't render anything visible but sets up the Kanban store
 * with the appropriate data for the current channel
 */
export default function InitKanban({ channelId, initialData, columns = [] }: InitKanbanProps) {
  const { setCurrentBoard, subscribeToChanges } = useKanbanStore();
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Initialize the Kanban board for this channel
  useEffect(() => {
    const initializeBoard = async () => {
      try {
        // First, try to get the board by channel ID
        const response = await fetch(`/api/kanban/board/by-channel/${channelId}`);
        const data = await response.json();
        
        if (response.ok && data.board) {
          // Board exists, set it as current and subscribe to changes
          console.log("Found existing Kanban board:", data.board.id);
          setCurrentBoard(data.board.id.toString());
          subscribeToChanges(data.board.id.toString());
          setIsInitialized(true);
        } else {
          // Board doesn't exist, create a new one
          console.log("Creating new Kanban board for channel:", channelId);
          const createResponse = await fetch('/api/kanban/board', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ channelId, name: 'Kanban Board' }),
          });
          
          if (createResponse.ok) {
            const createData = await createResponse.json();
            setCurrentBoard(createData.board.id.toString());
            subscribeToChanges(createData.board.id.toString());
            setIsInitialized(true);
          } else {
            const error = await createResponse.json();
            console.error("Error creating board:", error);
            toast.error("Failed to create Kanban board");
          }
        }
      } catch (error) {
        console.error("Error initializing Kanban board:", error);
        toast.error("Failed to initialize Kanban board");
      }
    };
    
    if (!isInitialized) {
      initializeBoard();
    }
    
    // Cleanup function to unsubscribe from realtime changes
    return () => {
      useKanbanStore.getState().unsubscribeFromChanges();
    };
  }, [channelId, setCurrentBoard, subscribeToChanges, isInitialized]);
  
  // Separate effect for hydrating with initial data to avoid circular updates
  useEffect(() => {
    // Only proceed if we have initial data and the board exists
    if (initialData && useKanbanStore.getState().boards[channelId] && columns.length > 0) {
      console.log("Initializing Kanban board with data:", initialData);
      console.log("Columns:", columns);
      
      // Create a custom action to update the board with database data
      const updateBoardWithDbData = () => {
        useKanbanStore.setState((state) => {
          // Get the current board
          const currentBoard = state.boards[channelId];
          if (!currentBoard) return state; // No changes if board doesn't exist
          
          // Create updated columns with tasks
          const updatedColumns = columns.map(column => ({
            id: column.id,
            title: column.title,
            color: column.color || '#3a3a3a',
            tasks: column.tasks || [],
          }));
          
          // Return updated state
          return {
            boards: {
              ...state.boards,
              [channelId]: {
                ...currentBoard,
                id: initialData.id.toString(),
                columns: updatedColumns,
              },
            },
            currentBoardId: channelId,
          };
        });
      };
      
      // Call the update function once
      updateBoardWithDbData();
    }
  }, [channelId, initialData, columns]); // Removed boards dependency to avoid circular updates
  
  // This component doesn't render anything visible
  return null;
}
