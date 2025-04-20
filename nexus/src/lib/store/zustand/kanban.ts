import { create } from 'zustand';
import { createClient } from '@/utils/supabase/client';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';
import {
  getFullKanbanBoardDirect,
  getKanbanBoardByChannelIdDirect,
  updateKanbanColumnDirect,
  deleteKanbanColumnDirect,
  updateKanbanTaskDirect,
  deleteKanbanTaskDirect,
  moveKanbanTaskDirect,
  updateKanbanTagDirect,
  deleteKanbanTagDirect
} from '@/lib/api/kanban-direct';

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
  description?: string;
  tags: KanbanTag[];
  assignees: KanbanUser[];
  dueDate?: string;
  createdAt: string;
  priority?: string;
  status?: string;
  images?: string[];
  checklist?: { id: string; text: string; completed: boolean }[];
  position?: number;
};

export type KanbanColumn = {
  id: string;
  title: string;
  tasks: KanbanTask[];
  color?: string;
  position?: number;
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
  getTaskById: (taskId: string) => KanbanTask | null;
  getColumnTasks: (columnId: string) => KanbanTask[];
  moveTask: (
    taskId: string,
    sourceColumnId: string,
    destinationColumnId: string,
    sourceIndex: number,
    destinationIndex: number
  ) => void;
  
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
        
        // Use the direct function instead of the API route
        const { board, columns, tasksByColumn, tags, error } = await getFullKanbanBoardDirect(boardId);
        
        if (error || !board) throw error || new Error('Board not found');
        
        // Transform the data to match our store structure
        const kanbanBoard: KanbanBoard = {
          id: board.id.toString(),
          columns: (columns || []).map((column: any) => ({
            id: column.id.toString(),
            title: column.title,
            color: column.color || '#3a3a3a',
            position: column.position,
            tasks: (tasksByColumn && tasksByColumn[column.id] ? tasksByColumn[column.id] : []).map((task: any) => ({
              id: task.id.toString(),
              title: task.title,
              description: task.description || '',
              tags: task.tags || [],
              assignees: task.assignees || [],
              dueDate: task.due_date,
              createdAt: task.created_at,
              priority: task.priority || 'medium',
              status: task.status || 'in-progress',
              images: task.images || [],
              checklist: task.checklist || [],
              position: task.position,
            })),
          })),
          users: [], // This would be populated from project members
          availableTags: (tags || []).map((tag: any) => ({
            id: tag.id.toString(),
            name: tag.name,
            color: tag.color,
          })),
        };
        
        set((state) => ({
          boards: {
            ...state.boards,
            [boardId]: kanbanBoard,
          },
          isLoading: false,
        }));
      } catch (error) {
        console.error('Error fetching board:', error);
        set({ error: 'Failed to fetch board data', isLoading: false });
        toast.error('Failed to fetch board data');
      }
    },
    
    // Board actions
    createBoard: async (channelId: string) => {
      try {
        const response = await getKanbanBoardByChannelIdDirect(channelId);
        
        if (!response || response.error) throw new Error('Failed to create board');
        
        if (response.board) {
          await get().fetchBoard(response.board.id.toString());
          set({ currentBoardId: response.board.id.toString() });
        }
        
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
        if (!board) throw new Error('Board not found');
        
        const position = board.columns.length;
        
        // Create a new column with a temporary ID
        const tempColumnId = uuidv4();
        
        // Optimistically update the UI
        set((state) => ({
          boards: {
            ...state.boards,
            [boardId]: {
              ...board,
              columns: [
                ...board.columns,
                {
                  id: tempColumnId,
                  title,
                  color,
                  tasks: [],
                },
              ],
            },
          },
        }));
        
        // Make the API call
        try {
          // Use the direct function to create a column
          const response = await updateKanbanColumnDirect(
            boardId,
            title,
            '', // Empty string for columnId when creating a new column
            position.toString(),
            color
          );
          
          if (!response) throw new Error('Failed to add column');
          
          // The realtime subscription will update the state with the real ID
        } catch (error) {
          // Revert the optimistic update on error
          set((state) => ({
            boards: {
              ...state.boards,
              [boardId]: {
                ...board,
                columns: board.columns.filter((col) => col.id !== tempColumnId),
              },
            },
          }));
          throw error;
        }
      } catch (error) {
        console.error('Error adding column:', error);
        toast.error('Failed to add column');
      }
    },
    
    updateColumn: async (boardId: string, columnId: string, title: string, color?: string) => {
      try {
        const board = get().boards[boardId];
        if (!board) return;
        
        const column = board.columns.find((col) => col.id === columnId);
        if (!column) return;
        
        // Optimistically update the UI
        set((state) => ({
          boards: {
            ...state.boards,
            [boardId]: {
              ...board,
              columns: board.columns.map((col) =>
                col.id === columnId ? { ...col, title, color: color || col.color } : col
              ),
            },
          },
        }));
        
        // Make the API call
        try {
          const position = column.position !== undefined ? column.position.toString() : "0";
          const response = await updateKanbanColumnDirect(boardId, title, columnId, position, color);
          
          if (!response) throw new Error('Failed to update column');
        } catch (error) {
          // Revert the optimistic update on error
          set((state) => ({
            boards: {
              ...state.boards,
              [boardId]: {
                ...board,
                columns: board.columns.map((col) =>
                  col.id === columnId ? column : col
                ),
              },
            },
          }));
          throw error;
        }
      } catch (error) {
        console.error('Error updating column:', error);
        toast.error('Failed to update column');
      }
    },
    
    deleteColumn: async (boardId: string, columnId: string) => {
      try {
        const response = await deleteKanbanColumnDirect(columnId);
        
        if (!response) throw new Error('Failed to delete column');
        
        // The realtime subscription will update the state
      } catch (error) {
        console.error('Error deleting column:', error);
        toast.error('Failed to delete column');
      }
    },
    
    // Task actions
    addTask: async (boardId: string, columnId: string, task: Omit<KanbanTask, 'id' | 'createdAt'>) => {
      try {
        const board = get().boards[boardId];
        if (!board) return;
        
        const column = board.columns.find((col) => col.id === columnId);
        if (!column) return;
        
        // Create a new task with a temporary ID
        const tempTaskId = uuidv4();
        const newTask = {
          id: tempTaskId,
          ...task,
          createdAt: new Date().toISOString(),
        };
        
        // Optimistically update the UI
        set((state) => ({
          boards: {
            ...state.boards,
            [boardId]: {
              ...board,
              columns: board.columns.map((col) =>
                col.id === columnId
                  ? { ...col, tasks: [...col.tasks, newTask] }
                  : col
              ),
            },
          },
        }));
        
        // Make the API call
        try {
          const position = column.tasks.length;
          
          const response = await updateKanbanTaskDirect({
            task,
            columnId,
            boardId,
            position
          });
          
          if (!response || !response.task) throw new Error('Failed to add task');
          
          console.log("Task created in database with ID:", response.task.id);
          
          // Update the task in the store with the real database ID
          set((state) => {
            const boardCopy = { ...state.boards[boardId] };
            const columnsCopy = [...boardCopy.columns];
            const columnIndex = columnsCopy.findIndex(col => col.id === columnId);
            
            if (columnIndex === -1) return state;
            
            const columnCopy = { ...columnsCopy[columnIndex] };
            const tasksCopy = [...columnCopy.tasks];
            const taskIndex = tasksCopy.findIndex(t => t.id === tempTaskId);
            
            if (taskIndex === -1) return state;
            
            // Replace the temporary ID with the real database ID
            tasksCopy[taskIndex] = { 
              ...tasksCopy[taskIndex], 
              id: response.task.id.toString() 
            };
            
            columnCopy.tasks = tasksCopy;
            columnsCopy[columnIndex] = columnCopy;
            boardCopy.columns = columnsCopy;
            
            return {
              boards: {
                ...state.boards,
                [boardId]: boardCopy,
              },
            };
          });
          
          // The realtime subscription will handle further updates
        } catch (error) {
          // Revert the optimistic update on error
          set((state) => ({
            boards: {
              ...state.boards,
              [boardId]: {
                ...board,
                columns: board.columns.map((col) =>
                  col.id === columnId
                    ? {
                        ...col,
                        tasks: col.tasks.filter((t) => t.id !== tempTaskId),
                      }
                    : col
                ),
              },
            },
          }));
          throw error;
        }
      } catch (error) {
        console.error('Error adding task:', error);
        toast.error('Failed to add task');
      }
    },
    
    updateTask: async (
      boardId: string,
      columnId: string,
      taskId: string,
      updates: Partial<Omit<KanbanTask, 'id' | 'createdAt'>>
    ) => {
      const board = get().boards[boardId];
      if (!board) return;
      
      const columnIndex = board.columns.findIndex((col) => col.id === columnId);
      if (columnIndex === -1) return;
      
      const column = board.columns[columnIndex];
      const taskIndex = column.tasks.findIndex((task) => task.id === taskId);
      if (taskIndex === -1) return;
      
      // Create a backup of the current state
      const originalBoard = { ...board };
      
      try {
        // Optimistically update the state
        set((state) => {
          const boardCopy = { ...state.boards[boardId] };
          const columnsCopy = [...boardCopy.columns];
          const columnCopy = { ...columnsCopy[columnIndex] };
          const tasksCopy = [...columnCopy.tasks];
          const taskCopy = { ...tasksCopy[taskIndex], ...updates };
          
          tasksCopy[taskIndex] = taskCopy;
          columnCopy.tasks = tasksCopy;
          columnsCopy[columnIndex] = columnCopy;
          boardCopy.columns = columnsCopy;
          
          return {
            boards: {
              ...state.boards,
              [boardId]: boardCopy,
            },
          };
        });
        
        // Save to database
        const response = await updateKanbanTaskDirect({
          taskId,
          columnId,
          boardId,
          task: {
            ...column.tasks[taskIndex],
            ...updates,
          },
        });
        
        if (!response) throw new Error('Failed to update task');
      } catch (error) {
        // Revert the optimistic update on error
        set((state) => ({
          boards: {
            ...state.boards,
            [boardId]: { ...originalBoard },
          },
        }));
        
        console.error('Error updating task:', error);
        toast.error('Failed to update task');
      }
    },
    
    deleteTask: async (boardId: string, columnId: string, taskId: string) => {
      try {
        const response = await deleteKanbanTaskDirect(taskId);
        
        if (!response) throw new Error('Failed to delete task');
        
        // The realtime subscription will update the state
      } catch (error) {
        console.error('Error deleting task:', error);
        toast.error('Failed to delete task');
      }
    },
    
    getTaskById: (taskId: string) => {
      const { boards, currentBoardId } = get();
      
      if (!currentBoardId || !boards[currentBoardId]) return null;
      
      const board = boards[currentBoardId];
      
      for (const column of board.columns) {
        const task = column.tasks.find(task => task.id === taskId);
        if (task) return task;
      }
      
      return null;
    },
    
    getColumnTasks: (columnId: string) => {
      const { boards, currentBoardId } = get();
      
      if (!currentBoardId || !boards[currentBoardId]) return [];
      
      const board = boards[currentBoardId];
      const column = board.columns.find(col => col.id === columnId);
      
      return column ? column.tasks : [];
    },
    
    moveTask: async (
      taskId: string,
      sourceColumnId: string,
      destinationColumnId: string,
      sourceIndex: number,
      destinationIndex: number
    ) => {
      try {
        const boardId = get().currentBoardId;
        if (!boardId) return;
        
        const board = get().boards[boardId];
        if (!board) return;
        
        const sourceColumn = board.columns.find((col) => col.id === sourceColumnId);
        const destinationColumn = board.columns.find((col) => col.id === destinationColumnId);
        
        if (!sourceColumn || !destinationColumn) return;
        
        const task = sourceColumn.tasks.find((task) => task.id === taskId);
        if (!task) return;
        
        // Optimistically update the UI
        const newSourceTasks = [...sourceColumn.tasks];
        newSourceTasks.splice(sourceIndex, 1);
        
        const newDestinationTasks = [...destinationColumn.tasks];
        newDestinationTasks.splice(destinationIndex, 0, task);
        
        set((state) => ({
          boards: {
            ...state.boards,
            [boardId]: {
              ...board,
              columns: board.columns.map((col) => {
                if (col.id === sourceColumnId) {
                  return { ...col, tasks: newSourceTasks };
                }
                if (col.id === destinationColumnId) {
                  return { ...col, tasks: newDestinationTasks };
                }
                return col;
              }),
            },
          },
        }));
        
        // Make the API call
        try {
          const response = await moveKanbanTaskDirect(
            taskId,
            destinationColumnId,
            destinationIndex.toString()
          );
          
          if (!response) throw new Error('Failed to move task');
        } catch (error) {
          // Revert the optimistic update on error
          set((state) => ({
            boards: {
              ...state.boards,
              [boardId]: { ...board },
            },
          }));
          throw error;
        }
      } catch (error) {
        console.error('Error moving task:', error);
        toast.error('Failed to move task');
      }
    },
    
    // Tag actions
    addTag: async (boardId: string, tag) => {
      try {
        const response = await updateKanbanTagDirect(boardId, tag);
        
        if (!response) throw new Error('Failed to add tag');
        
        // The realtime subscription will update the state
      } catch (error) {
        console.error('Error adding tag:', error);
        toast.error('Failed to add tag');
      }
    },
    
    deleteTag: async (boardId: string, tagId: string) => {
      try {
        const response = await deleteKanbanTagDirect(tagId);
        
        if (!response) throw new Error('Failed to delete tag');
        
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
