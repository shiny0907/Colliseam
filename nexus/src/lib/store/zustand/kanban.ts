import { create } from 'zustand';
import { createClient } from '@/utils/supabase/client';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';

export type KanbanTag = {
  id: string;
  name: string;
  color: string;
};

export type KanbanUser = {
  id: string;
  name: string;
  avatar: string;
  role: string;
};

export type KanbanTask = {
  id: string;
  title: string;
  description: string;
  tags: KanbanTag[];
  assignees: KanbanUser[];
  dueDate?: string;
  createdAt: string;
  priority?: string;
  status?: string;
  images?: string[];
  checklist?: { id: string; text: string; completed: boolean }[];
};

export type KanbanColumn = {
  id: string;
  title: string;
  tasks: KanbanTask[];
  color?: string;
};

export type KanbanBoard = {
  id: string;
  columns: KanbanColumn[];
  users: KanbanUser[];
  availableTags: KanbanTag[];
};

interface KanbanState {
  boards: Record<string, KanbanBoard>;
  currentBoardId: string | null;
  isLoading: boolean;
  error: string | null;
  
  // Board actions
  createBoard: (channelId: string) => void;
  setCurrentBoard: (boardId: string) => void;
  fetchBoard: (boardId: string) => Promise<void>;
  
  // Column actions
  addColumn: (boardId: string, title: string, color?: string) => void;
  updateColumn: (boardId: string, columnId: string, title: string, color?: string) => void;
  deleteColumn: (boardId: string, columnId: string) => void;
  
  // Task actions
  addTask: (boardId: string, columnId: string, task: Omit<KanbanTask, 'id' | 'createdAt'>) => void;
  updateTask: (boardId: string, columnId: string, taskId: string, updates: Partial<Omit<KanbanTask, 'id' | 'createdAt'>>) => void;
  deleteTask: (boardId: string, columnId: string, taskId: string) => void;
  moveTask: (boardId: string, sourceColumnId: string, destinationColumnId: string, taskId: string) => void;
  
  // Tag actions
  addTag: (boardId: string, tag: Omit<KanbanTag, 'id'>) => void;
  deleteTag: (boardId: string, tagId: string) => void;
  
  // User actions
  addUser: (boardId: string, user: Omit<KanbanUser, 'id'>) => void;
  removeUser: (boardId: string, userId: string) => void;
  
  // Subscription
  subscribeToChanges: (boardId: string) => void;
  unsubscribeFromChanges: () => void;
}

export const useKanbanStore = create<KanbanState>()((set, get) => {
  // Initialize Supabase client
  const supabase = createClient();
  let subscription: any = null;
  
  return {
    boards: {},
    currentBoardId: null,
    isLoading: false,
    error: null,
    
    // Fetch board data from Supabase
    fetchBoard: async (boardId: string) => {
      try {
        set({ isLoading: true, error: null });
        
        // Call the API endpoint to get the full board data
        const response = await fetch(`/api/kanban/board/${boardId}`);
        if (!response.ok) throw new Error('Failed to fetch board data');
        
        const data = await response.json();
        
        // Transform the data to match our store structure
        const board: KanbanBoard = {
          id: data.board.id.toString(),
          columns: data.columns.map((column: any) => ({
            id: column.id.toString(),
            title: column.title,
            color: column.color || '#3a3a3a',
            tasks: (data.tasksByColumn[column.id] || []).map((task: any) => ({
              id: task.id.toString(),
              title: task.title,
              description: task.description || '',
              tags: task.tags || [],
              assignees: task.assignees || [],
              dueDate: task.due_date,
              createdAt: task.created_at,
              priority: task.priority,
              status: task.status,
              images: task.images || [],
              checklist: task.checklist || [],
            })),
          })),
          users: [], // This would be populated from project members
          availableTags: data.tags.map((tag: any) => ({
            id: tag.id.toString(),
            name: tag.name,
            color: tag.color,
          })),
        };
        
        set((state) => ({
          boards: {
            ...state.boards,
            [boardId]: board,
          },
          isLoading: false,
        }));
        
      } catch (error) {
        console.error('Error fetching board:', error);
        set({ 
          error: error instanceof Error ? error.message : 'An unknown error occurred',
          isLoading: false 
        });
      }
    },
    
    // Board actions
    createBoard: async (channelId: string) => {
      try {
        const response = await fetch('/api/kanban/board', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ channelId, name: 'Kanban Board' }),
        });
        
        if (!response.ok) throw new Error('Failed to create board');
        
        const data = await response.json();
        await get().fetchBoard(data.board.id.toString());
        set({ currentBoardId: data.board.id.toString() });
        
      } catch (error) {
        console.error('Error creating board:', error);
        toast.error('Failed to create board');
      }
    },
    
    setCurrentBoard: (boardId: string) => {
      set({ currentBoardId: boardId });
      // Fetch the latest data when setting a board
      get().fetchBoard(boardId);
      // Subscribe to realtime changes
      get().subscribeToChanges(boardId);
    },
    
    // Column actions
    addColumn: async (boardId: string, title: string, color = '#3a3a3a') => {
      try {
        const board = get().boards[boardId];
        if (!board) return;
        
        const position = board.columns.length;
        
        const response = await fetch('/api/kanban/column', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, boardId, position, color }),
        });
        
        if (!response.ok) throw new Error('Failed to add column');
        
        // The realtime subscription will update the state
      } catch (error) {
        console.error('Error adding column:', error);
        toast.error('Failed to add column');
      }
    },
    
    updateColumn: async (boardId: string, columnId: string, title: string, color?: string) => {
      try {
        const response = await fetch(`/api/kanban/column/${columnId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, color }),
        });
        
        if (!response.ok) throw new Error('Failed to update column');
        
        // The realtime subscription will update the state
      } catch (error) {
        console.error('Error updating column:', error);
        toast.error('Failed to update column');
      }
    },
    
    deleteColumn: async (boardId: string, columnId: string) => {
      try {
        const response = await fetch(`/api/kanban/column/${columnId}`, {
          method: 'DELETE',
        });
        
        if (!response.ok) throw new Error('Failed to delete column');
        
        // The realtime subscription will update the state
      } catch (error) {
        console.error('Error deleting column:', error);
        toast.error('Failed to delete column');
      }
    },
    
    // Task actions
    addTask: async (boardId: string, columnId: string, task) => {
      try {
        const board = get().boards[boardId];
        if (!board) return;
        
        const column = board.columns.find((col) => col.id === columnId);
        if (!column) return;
        
        const position = column.tasks.length;
        
        const response = await fetch('/api/kanban/task', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: task.title,
            description: task.description,
            columnId,
            boardId,
            position,
            priority: task.priority,
            status: task.status,
            dueDate: task.dueDate,
            tags: task.tags?.map((tag) => tag.id),
            assignees: task.assignees?.map((user) => user.id),
            images: task.images,
            checklist: task.checklist,
          }),
        });
        
        if (!response.ok) throw new Error('Failed to add task');
        
        // The realtime subscription will update the state
      } catch (error) {
        console.error('Error adding task:', error);
        toast.error('Failed to add task');
      }
    },
    
    updateTask: async (boardId: string, columnId: string, taskId: string, updates) => {
      try {
        const response = await fetch(`/api/kanban/task/${taskId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...updates,
            tags: updates.tags?.map((tag) => tag.id),
            assignees: updates.assignees?.map((user) => user.id),
          }),
        });
        
        if (!response.ok) throw new Error('Failed to update task');
        
        // The realtime subscription will update the state
      } catch (error) {
        console.error('Error updating task:', error);
        toast.error('Failed to update task');
      }
    },
    
    deleteTask: async (boardId: string, columnId: string, taskId: string) => {
      try {
        const response = await fetch(`/api/kanban/task/${taskId}`, {
          method: 'DELETE',
        });
        
        if (!response.ok) throw new Error('Failed to delete task');
        
        // The realtime subscription will update the state
      } catch (error) {
        console.error('Error deleting task:', error);
        toast.error('Failed to delete task');
      }
    },
    
    moveTask: async (boardId: string, sourceColumnId: string, destinationColumnId: string, taskId: string) => {
      try {
        const board = get().boards[boardId];
        if (!board) return;
        
        const destinationColumn = board.columns.find((col) => col.id === destinationColumnId);
        if (!destinationColumn) return;
        
        const position = destinationColumn.tasks.length;
        
        const response = await fetch(`/api/kanban/task/${taskId}/move`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            columnId: destinationColumnId,
            position,
          }),
        });
        
        if (!response.ok) throw new Error('Failed to move task');
        
        // The realtime subscription will update the state
      } catch (error) {
        console.error('Error moving task:', error);
        toast.error('Failed to move task');
      }
    },
    
    // Tag actions
    addTag: async (boardId: string, tag) => {
      try {
        const response = await fetch('/api/kanban/tag', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: tag.name,
            color: tag.color,
            boardId,
          }),
        });
        
        if (!response.ok) throw new Error('Failed to add tag');
        
        // The realtime subscription will update the state
      } catch (error) {
        console.error('Error adding tag:', error);
        toast.error('Failed to add tag');
      }
    },
    
    deleteTag: async (boardId: string, tagId: string) => {
      try {
        const response = await fetch(`/api/kanban/tag/${tagId}`, {
          method: 'DELETE',
        });
        
        if (!response.ok) throw new Error('Failed to delete tag');
        
        // The realtime subscription will update the state
      } catch (error) {
        console.error('Error deleting tag:', error);
        toast.error('Failed to delete tag');
      }
    },
    
    // User actions
    addUser: async (boardId: string, user) => {
      // This would be handled by project member management
      // For now, just update the local state
      set((state) => {
        const board = state.boards[boardId];
        if (!board) return state;
        
        const newUser: KanbanUser = {
          id: uuidv4(), // Generate a new UUID for the user
          name: user.name,
          avatar: user.avatar,
          role: user.role || 'Member',
        };
        
        return {
          boards: {
            ...state.boards,
            [boardId]: {
              ...board,
              users: [...board.users, newUser],
            },
          },
        };
      });
    },
    
    removeUser: async (boardId: string, userId: string) => {
      // This would be handled by project member management
      // For now, just update the local state
      set((state) => {
        const board = state.boards[boardId];
        if (!board) return state;
        
        return {
          boards: {
            ...state.boards,
            [boardId]: {
              ...board,
              users: board.users.filter((user) => user.id !== userId),
            },
          },
        };
      });
    },
    
    // Realtime subscriptions
    subscribeToChanges: (boardId: string) => {
      // Unsubscribe from any existing subscription
      get().unsubscribeFromChanges();
      
      // Subscribe to changes in the kanban_board table
      subscription = supabase
        .channel(`kanban-changes-${boardId}`)
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'kanban_board',
          filter: `id=eq.${boardId}` 
        }, () => {
          get().fetchBoard(boardId);
        })
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'kanban_column',
          filter: `board_id=eq.${boardId}` 
        }, () => {
          get().fetchBoard(boardId);
        })
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'kanban_task',
          filter: `board_id=eq.${boardId}` 
        }, () => {
          get().fetchBoard(boardId);
        })
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'kanban_tag',
          filter: `board_id=eq.${boardId}` 
        }, () => {
          get().fetchBoard(boardId);
        })
        .subscribe();
    },
    
    unsubscribeFromChanges: () => {
      if (subscription) {
        supabase.removeChannel(subscription);
        subscription = null;
      }
    },
  };
});
