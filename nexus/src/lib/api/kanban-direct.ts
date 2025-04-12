"use server"

import { createClient } from '@/utils/supabase/server';

// Board Functions
export async function getFullKanbanBoardDirect(boardId: string) {
  try {
    const supabase = await createClient();
    
    // Log for debugging
    console.log("Fetching Kanban board with ID:", boardId);
    
    const { data: board, error: boardError } = await supabase
      .from("kanban_board")
      .select("*")
      .eq("id", parseInt(boardId, 10))
      .single();
    
    if (boardError) throw boardError;
    
    console.log("Fetched board:", board);
    
    // Fetch columns for the board
    const { data: columns, error: columnsError } = await supabase
      .from("kanban_column")
      .select("*")
      .eq("board_id", parseInt(boardId, 10))
      .order("position", { ascending: true });
    
    if (columnsError) {
      console.error("Error fetching columns:", columnsError);
      throw columnsError;
    }
    
    console.log("Fetched columns:", columns);
    
    // Create a mapping of tasks by column ID
    let tasksByColumn: Record<string, any[]> = {};
    
    try {
      // First, try to fetch tasks with board_id (might fail if column doesn't exist)
      const { data: tasks, error: tasksError } = await supabase
        .from("kanban_task")
        .select("*, kanban_task_tag(tag_id)")
        .eq("board_id", parseInt(boardId, 10));
      
      if (tasksError) {
        console.error("Error fetching tasks by board_id:", tasksError);
        
        // Fallback: try to fetch tasks by joining with columns instead
        const { data: fallbackTasks, error: fallbackError } = await supabase
          .from("kanban_task")
          .select("*, kanban_task_tag(tag_id)")
          .in("column_id", columns.map(col => col.id));
        
        if (fallbackError) {
          console.error("Error in fallback task fetch:", fallbackError);
          throw fallbackError;
        }
        
        // Group tasks by column
        if (fallbackTasks) {
          tasksByColumn = fallbackTasks.reduce((acc: Record<string, any[]>, task: any) => {
            if (!acc[task.column_id]) acc[task.column_id] = [];
            acc[task.column_id].push(task);
            return acc;
          }, {});
        }
      } else {
        // Group tasks by column
        if (tasks) {
          tasksByColumn = tasks.reduce((acc: Record<string, any[]>, task: any) => {
            if (!acc[task.column_id]) acc[task.column_id] = [];
            acc[task.column_id].push(task);
            return acc;
          }, {});
        }
      }
    } catch (tasksError) {
      console.error("Error fetching tasks:", tasksError);
    }
    
    // Fetch tags for the board
    const { data: tags, error: tagsError } = await supabase
      .from("kanban_tag")
      .select("*")
      .eq("board_id", parseInt(boardId, 10));
    
    if (tagsError) throw tagsError;
    
    return { board, columns, tasksByColumn, tags, error: null };
  } catch (error) {
    console.error("Error fetching Kanban board:", error);
    return { board: null, columns: [], tasksByColumn: {}, tags: [], error };
  }
}

export async function getKanbanBoardByChannelIdDirect(channelId: string) {
  try {
    const supabase = await createClient();
    
    // Try to parse channelId as a number
    // const channelIdNum = parseInt(channelId, 10) || 0;

    console.log("Channel ID:", channelId);
    
    const { data: board, error } = await supabase
      .from("kanban_board")
      .select("*")
      .eq("channel_id", +channelId)
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') {
        // Board doesn't exist, create a new one
        const { data: newBoard, error: createError } = await supabase
          .from("kanban_board")
          .insert({ 
            channel_id: +channelId, 
            title: "Kanban Board",
            project_id: 1 // Default project ID, adjust as needed
          })
          .select()
          .single();
        
        if (createError) throw createError;
        
        // Create default columns
        const defaultColumns = [
          { title: "To Do", board_id: newBoard.id, position: 0, color: "#3a3a3a" },
          { title: "In Progress", board_id: newBoard.id, position: 1, color: "#3a3a3a" },
          { title: "Done", board_id: newBoard.id, position: 2, color: "#3a3a3a" },
        ];
        
        await supabase.from("kanban_column").insert(defaultColumns);
        
        // Create default tags
        const defaultTags = [
          { name: "Bug", board_id: newBoard.id, color: "#e11d48" },
          { name: "Feature", board_id: newBoard.id, color: "#8b5cf6" },
          { name: "Enhancement", board_id: newBoard.id, color: "#10b981" },
        ];
        
        await supabase.from("kanban_tag").insert(defaultTags);
        
        return { board: newBoard, error: null };
      }
      
      throw error;
    }
    
    return { board, error: null };
  } catch (error) {
    console.error("Error getting Kanban board by channel ID:", error);
    return { board: null, error };
  }
}

// Column Functions
export async function updateKanbanColumnDirect(
  boardId: string,
  title: string,
  columnId: string,
  position: string | number,
  color?: string
) {
  try {
    const supabase = await createClient();
    
    // Convert position to number if it's a string
    const positionNum = typeof position === 'string' ? parseInt(position, 10) : position;
    
    const updates = {
      title,
      position: positionNum,
      color,
    };
    
    // Check user authentication
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { column: null, error: 'Unauthorized' };
    }
    
    const { data: column, error } = await supabase
      .from("kanban_column")
      .update(updates)
      .eq("id", parseInt(columnId, 10))
      .select()
      .single();
    
    if (error) throw error;
    
    return { column, error: null };
  } catch (error) {
    console.error("Error updating Kanban column:", error);
    return { column: null, error };
  }
}

export async function deleteKanbanColumnDirect(columnId: string) {
  try {
    const supabase = await createClient();
    
    // Check user authentication
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { error: 'Unauthorized' };
    }
    
    // Move tasks to another column or delete them
    await supabase.from("kanban_task").delete().eq("column_id", parseInt(columnId, 10));

    const { error } = await supabase.from("kanban_column").delete().eq("id", parseInt(columnId, 10));

    if (error) throw error;

    return { error: null };
  } catch (error) {
    console.error("Error deleting Kanban column:", error);
    return { error };
  }
}

// Task Functions
export async function getKanbanTaskDirect(taskId: string) {
  try {
    const supabase = await createClient();
    
    const { data: task, error } = await supabase
      .from("kanban_task")
      .select("*, kanban_task_tag(tag_id)")
      .eq("id", parseInt(taskId, 10))
      .single();
    
    if (error) throw error;
    
    // Get tags for this task
    const tagIds = task.kanban_task_tag.map((tt: any) => tt.tag_id);
    const { data: tags, error: tagsError } = await supabase
      .from("kanban_tag")
      .select("*")
      .in("id", tagIds);
    
    if (tagsError) throw tagsError;
    
    return { 
      task: {
        ...task,
        tags,
        kanban_task_tag: undefined,
      }, 
      error: null 
    };
  } catch (error) {
    console.error("Error fetching Kanban task:", error);
    return { task: null, error };
  }
}

export async function updateKanbanTaskDirect(
  boardId: string,
  columnId: string,
  task: any,
  position: string | number,
  taskId?: string
) {
  try {
    const supabase = await createClient();
    
    // Convert position to number if it's a string
    const positionNum = typeof position === 'string' ? parseInt(position, 10) : position;
    
    // Check user authentication
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { task: null, error: 'Unauthorized' };
    }
    
    const taskIdToUse = taskId || task.id;
    
    if (taskIdToUse) {
      // Update existing task
      const updates: any = {
        title: task.title,
        description: task.description || '',
      };
      
      if (task.priority !== undefined) updates.priority = task.priority;
      if (task.status !== undefined) updates.status = task.status;
      if (task.dueDate !== undefined) updates.due_date = task.dueDate;
      // Removing images as it might not exist in the database
      // if (task.images !== undefined) updates.images = task.images;
      // Removing checklist as it doesn't exist in the database
      // if (task.checklist !== undefined) updates.checklist = task.checklist;
      if (positionNum !== undefined) updates.position = positionNum;
      
      const { data: updatedTask, error } = await supabase
        .from("kanban_task")
        .update(updates)
        .eq("id", parseInt(taskIdToUse, 10))
        .select()
        .single();
      
      if (error) throw error;
      
      // Update tags if provided
      if (task.tags !== undefined) {
        // First, remove all existing tags
        await supabase
          .from("kanban_task_tag")
          .delete()
          .eq("task_id", parseInt(taskIdToUse, 10));
        
        // Then add the new tags
        if (task.tags.length > 0) {
          const tagLinks = task.tags.map((tagId: string) => ({
            task_id: parseInt(taskIdToUse, 10),
            tag_id: parseInt(tagId, 10),
          }));
          
          await supabase.from("kanban_task_tag").insert(tagLinks);
        }
      }
      
      return { task: updatedTask, error: null };
    } else {
      // Create new task
      const newTask = {
        title: task.title,
        description: task.description || '',
        column_id: parseInt(columnId, 10),
        board_id: parseInt(boardId, 10),
        position: positionNum,
        priority: task.priority,
        status: task.status,
        due_date: task.dueDate,
        // Removing images as it might not exist in the database
        // images: task.images || [],
        // Removing checklist as it doesn't exist in the database
        // checklist: task.checklist || [],
        created_at: new Date().toISOString(),
      };
      
      const { data: createdTask, error } = await supabase
        .from("kanban_task")
        .insert(newTask)
        .select()
        .single();
      
      if (error) throw error;
      
      // Add tags if provided
      if (task.tags && task.tags.length > 0) {
        const tagLinks = task.tags.map((tagId: string) => ({
          task_id: createdTask.id,
          tag_id: parseInt(tagId, 10),
        }));
        
        await supabase.from("kanban_task_tag").insert(tagLinks);
      }
      
      return { task: createdTask, error: null };
    }
  } catch (error) {
    console.error("Error updating Kanban task:", error);
    return { task: null, error };
  }
}

export async function moveKanbanTaskDirect(
  taskId: string,
  destinationColumnId: string,
  position: string | number
) {
  try {
    const supabase = await createClient();
    
    // Convert position to number if it's a string
    const positionNum = typeof position === 'string' ? parseInt(position, 10) : position;
    
    // Check user authentication
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return { task: null, error: 'Unauthorized' };
    }
    
    const updates = {
      column_id: parseInt(destinationColumnId, 10),
      position: positionNum,
    };
    
    const { data: task, error } = await supabase
      .from("kanban_task")
      .update(updates)
      .eq("id", parseInt(taskId, 10))
      .select()
      .single();
    
    if (error) throw error;
    
    return { task, error: null };
  } catch (error) {
    console.error("Error moving Kanban task:", error);
    return { task: null, error };
  }
}

export async function deleteKanbanTaskDirect(taskId: string) {
  try {
    const supabase = await createClient();
    
    // Check user authentication
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { error: 'Unauthorized' };
    }
    
    // First delete the task-tag associations
    await supabase
      .from("kanban_task_tag")
      .delete()
      .eq("task_id", parseInt(taskId, 10));
    
    // Then delete the task
    const { error } = await supabase
      .from("kanban_task")
      .delete()
      .eq("id", parseInt(taskId, 10));
    
    if (error) throw error;
    
    return { error: null };
  } catch (error) {
    console.error("Error deleting Kanban task:", error);
    return { error };
  }
}

// Tag Functions
export async function updateKanbanTagDirect(boardId: string, tag: any) {
  try {
    const supabase = await createClient();
    
    // Check user authentication
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { tag: null, error: 'Unauthorized' };
    }
    
    // Create a new tag
    const newTag = {
      name: tag.name,
      color: tag.color,
      board_id: parseInt(boardId, 10),
    };
    
    const { data: createdTag, error } = await supabase
      .from("kanban_tag")
      .insert(newTag)
      .select()
      .single();
    
    if (error) throw error;
    
    return { tag: createdTag, error: null };
  } catch (error) {
    console.error("Error creating Kanban tag:", error);
    return { tag: null, error };
  }
}

export async function deleteKanbanTagDirect(tagId: string) {
  try {
    const supabase = await createClient();
    
    // Check user authentication
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { error: 'Unauthorized' };
    }
    
    // First delete the task-tag associations
    await supabase
      .from("kanban_task_tag")
      .delete()
      .eq("tag_id", parseInt(tagId, 10));
    
    // Then delete the tag
    const { error } = await supabase
      .from("kanban_tag")
      .delete()
      .eq("id", parseInt(tagId, 10));
    
    if (error) throw error;
    
    return { error: null };
  } catch (error) {
    console.error("Error deleting Kanban tag:", error);
    return { error };
  }
}
