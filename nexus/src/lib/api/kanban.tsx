"use server";
import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

// Types
interface KanbanBoard {
  id?: string;
  title: string;
  channel_id: string;
  project_id: number;
  created_by: string;
  created_at?: string;
  updated_at?: string;
}

interface KanbanColumn {
  id?: string;
  title: string;
  board_id: string;
  position: number;
  created_at?: string;
  updated_at?: string;
}

interface KanbanTask {
  id?: string;
  title: string;
  description?: string;
  column_id: string;
  board_id?: string;
  position: number;
  priority?: string;
  status?: string;
  due_date?: string;
  created_by: string;
  created_at?: string;
  updated_at?: string;
  // These fields aren't in the database table but are used in the application
  tags?: { id: string; name: string; color: string }[];
  assignees?: { id: string; name: string; avatar: string; role: string }[];
  images?: string[];
  checklist?: { id: string; text: string; completed: boolean }[];
}

interface KanbanTag {
  id?: string;
  name: string;
  color: string;
  board_id: string;
  created_at?: string;
}

// Board Functions
export async function createKanbanBoard({ name, channelId, userId }: { name: string; channelId: string; userId: string }) {
  try {
    const supabase = await createClient();

    // First, get the channel to get the project_id
    const { data: channel, error: channelError } = await supabase.from("project_channels").select("project_id").eq("id", +channelId).single();

    if (channelError) {
      console.error("Error fetching channel:", channelError);
      throw channelError;
    }

    if (!channel || !channel.project_id) {
      throw new Error("Channel not found or has no project ID");
    }

    const { data: board, error } = await supabase
      .from("kanban_board")
      .insert({
        title: name,
        channel_id: +channelId,
        project_id: channel.project_id,
        // created_by: userId
      })
      .select()
      .single();

    if (error) throw error;

    // Create default columns
    if (board) {
      const defaultColumns = [
        { title: "To Do", position: 0 },
        { title: "In Progress", position: 1 },
        { title: "Done", position: 2 },
      ];

      for (const column of defaultColumns) {
        await createKanbanColumn({
          title: column.title,
          boardId: board.id.toString(),
          position: column.position,
        });
      }

      // Create default tags
      const defaultTags = [
        { name: "Bug", color: "#ef4444" },
        { name: "Feature", color: "#3b82f6" },
        { name: "Documentation", color: "#10b981" },
        { name: "Enhancement", color: "#8b5cf6" },
      ];

      for (const tag of defaultTags) {
        await createKanbanTag({
          name: tag.name,
          color: tag.color,
          boardId: board.id.toString(),
        });
      }
    }

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { board, error: null };
  } catch (error) {
    console.error("Error creating Kanban board:", error);
    return { board: null, error };
  }
}

export async function getKanbanBoard(boardId: string) {
  try {
    const supabase = await createClient();

    const { data: board, error } = await supabase.from("kanban_board").select("*").eq("id", +boardId).single();

    if (error) throw error;

    return { board, error: null };
  } catch (error) {
    console.error("Error fetching Kanban board:", error);
    return { board: null, error };
  }
}

export async function getKanbanBoardByChannelId(channelId: string) {
  try {
    const supabase = await createClient();

    const { data: board, error } = await supabase.from("kanban_board").select("*").eq("channel_id", +channelId).single();

    if (error) throw error;

    return { board, error: null };
  } catch (error) {
    console.error("Error fetching Kanban board by channel ID:", error);
    return { board: null, error };
  }
}

export async function updateKanbanBoard({ boardId, name }: { boardId: string; name: string }) {
  try {
    const supabase = await createClient();

    const { data: board, error } = await supabase
      .from("kanban_board")
      .update({ title: name, updated_at: new Date().toISOString() })
      .eq("id", +boardId)
      .select()
      .single();

    if (error) throw error;

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { board, error: null };
  } catch (error) {
    console.error("Error updating Kanban board:", error);
    return { board: null, error };
  }
}

export async function deleteKanbanBoard(boardId: string) {
  try {
    const supabase = await createClient();

    // First get all columns for this board
    const { data: columns } = await supabase.from("kanban_column").select("id").eq("board_id", +boardId);

    // Delete tasks for each column
    if (columns && columns.length > 0) {
      const columnIds = columns.map((col) => col.id);
      await supabase.from("kanban_task").delete().in("column_id", columnIds);
    }

    // Delete columns and tags
    await supabase.from("kanban_column").delete().eq("board_id", +boardId);
    await supabase.from("kanban_tag").delete().eq("board_id", +boardId);

    // Finally delete the board
    const { error } = await supabase.from("kanban_board").delete().eq("id", +boardId);

    if (error) throw error;

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { error: null };
  } catch (error) {
    console.error("Error deleting Kanban board:", error);
    return { error };
  }
}

// Column Functions
export async function createKanbanColumn({ title, boardId, position }: { title: string; boardId: string; position: number }) {
  try {
    const supabase = await createClient();

    const { data: column, error } = await supabase
      .from("kanban_column")
      .insert({
        title,
        board_id: +boardId,
        position,
      })
      .select()
      .single();

    if (error) throw error;

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { column, error: null };
  } catch (error) {
    console.error("Error creating Kanban column:", error);
    return { column: null, error };
  }
}

export async function getKanbanColumns(boardId: string) {
  try {
    const supabase = await createClient();

    const { data: columns, error } = await supabase.from("kanban_column").select("*").eq("board_id", +boardId).order("position");

    if (error) throw error;

    return { columns, error: null };
  } catch (error) {
    console.error("Error fetching Kanban columns:", error);
    return { columns: null, error };
  }
}

export async function updateKanbanColumn({ columnId, title, color }: { columnId: string; title: string; color?: string }) {
  try {
    const supabase = await createClient();

    const updates: any = {
      updated_at: new Date().toISOString(),
    };

    if (title !== undefined) updates.title = title;
    if (color !== undefined) updates.color = color;

    const { data: column, error } = await supabase
      .from("kanban_column")
      .update(updates)
      .eq("id", +columnId)
      .select()
      .single();

    if (error) throw error;

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { column, error: null };
  } catch (error) {
    console.error("Error updating Kanban column:", error);
    return { column: null, error };
  }
}

export async function deleteKanbanColumn(columnId: string) {
  try {
    const supabase = await createClient();

    // Move tasks to another column or delete them
    await supabase.from("kanban_task").delete().eq("column_id", +columnId);

    const { error } = await supabase.from("kanban_column").delete().eq("id", +columnId);

    if (error) throw error;

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { error: null };
  } catch (error) {
    console.error("Error deleting Kanban column:", error);
    return { error };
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
    await supabase.from("kanban_task").delete().eq("column_id", +columnId);

    const { error } = await supabase.from("kanban_column").delete().eq("id", +columnId);

    if (error) throw error;

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { error: null };
  } catch (error) {
    console.error("Error deleting Kanban column:", error);
    return { error };
  }
}

export async function reorderKanbanColumns({ boardId, columnPositions }: { boardId: string; columnPositions: { id: string; position: number }[] }) {
  try {
    const supabase = await createClient();

    // Update each column's position
    for (const { id, position } of columnPositions) {
      const { error } = await supabase
        .from("kanban_column")
        .update({ position, updated_at: new Date().toISOString() })
        .eq("id", +id)
        .eq("board_id", +boardId);

      if (error) throw error;
    }

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { error: null };
  } catch (error) {
    console.error("Error reordering Kanban columns:", error);
    return { error };
  }
}

// Client-side function to delete a Kanban column
export async function deleteKanbanColumnClient(columnId: string) {
  try {
    const response = await fetch(`/api/kanban/column/${columnId}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to delete column');
    }
    
    return { error: null };
  } catch (error) {
    console.error("Error deleting Kanban column:", error);
    return { error };
  }
}

// Helper function to convert database task to application task
function convertDbTaskToAppTask(
  dbTask: any,
  metadata?: {
    tags?: string[] | { id: string; name: string; color: string }[];
    assignees?: string[] | { id: string; name: string; avatar: string; role?: string }[];
    images?: string[];
    checklist?: { id: string; text: string; completed: boolean }[];
  },
): KanbanTask {
  // Convert string IDs to proper tag objects if needed
  let processedTags: { id: string; name: string; color: string }[] = [];

  if (metadata?.tags) {
    if (Array.isArray(metadata.tags)) {
      if (metadata.tags.length > 0 && typeof metadata.tags[0] === "string") {
        // Convert string array to tag objects
        processedTags = (metadata.tags as string[]).map((tagId) => ({
          id: tagId,
          name: "", // These will be populated from the database later
          color: "",
        }));
      } else {
        // Already tag objects
        processedTags = metadata.tags as { id: string; name: string; color: string }[];
      }
    }
  }

  // Convert string IDs to proper assignee objects if needed
  let processedAssignees: { id: string; name: string; avatar: string; role: string }[] = [];

  if (metadata?.assignees) {
    if (Array.isArray(metadata.assignees)) {
      if (metadata.assignees.length > 0 && typeof metadata.assignees[0] === "string") {
        // Convert string array to assignee objects
        processedAssignees = (metadata.assignees as string[]).map((assigneeId) => ({
          id: assigneeId,
          name: "", // These will be populated from the database later
          avatar: "",
          role: "member",
        }));
      } else {
        // Already assignee objects, ensure they have a role
        processedAssignees = (metadata.assignees as { id: string; name: string; avatar: string; role?: string }[]).map((assignee) => ({
          ...assignee,
          role: assignee.role || "member",
        }));
      }
    }
  }

  return {
    id: dbTask.id?.toString(),
    title: dbTask.title,
    description: dbTask.description,
    column_id: dbTask.column_id?.toString(),
    // Use the board_id from the column if available (from a join), otherwise undefined
    board_id: dbTask.kanban_column?.board_id?.toString() || undefined,
    position: dbTask.position,
    priority: dbTask.priority,
    status: dbTask.status,
    due_date: dbTask.due_date,
    created_by: dbTask.created_by,
    created_at: dbTask.created_at,
    updated_at: dbTask.updated_at,
    tags: processedTags,
    assignees: processedAssignees,
    images: metadata?.images || [],
    checklist: metadata?.checklist || [],
  };
}

// Task Functions
export async function createKanbanTask({
  title,
  description,
  columnId,
  boardId, // Keep this parameter for metadata but don't use it in the insert
  priority,
  status,
  dueDate,
  userId,
  tags,
  assignees,
  images,
  checklist,
}: {
  title: string;
  description?: string;
  columnId: string;
  boardId: string;
  priority?: string;
  status?: string;
  dueDate?: string;
  userId: string;
  tags?: string[];
  assignees?: string[];
  images?: string[];
  checklist?: { id: string; text: string; completed: boolean }[];
}) {
  try {
    const supabase = await createClient();

    // Get the highest order in the column
    const { data: tasks } = await supabase
      .from("kanban_task")
      .select("position")
      .eq("column_id", +columnId)
      .order("position", { ascending: false })
      .limit(1);

    const position = tasks && tasks.length > 0 ? tasks[0].position + 1 : 0;

    // Create the task
    const { data: task, error } = await supabase
      .from("kanban_task")
      .insert({
        title,
        description,
        column_id: +columnId,
        position,
        priority,
        status,
        due_date: dueDate,
        // created_by: userId,
      })
      .select()
      .single();

    if (error) throw error;

    // Convert database task to application task
    const taskWithMetadata = convertDbTaskToAppTask(task, {
      tags,
      assignees,
      images,
      checklist,
    });

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { task: taskWithMetadata, error: null };
  } catch (error) {
    console.error("Error creating Kanban task:", error);
    return { task: null, error };
  }
}

export async function getKanbanTasks(columnId: string) {
  try {
    const supabase = await createClient();

    const { data: tasks, error } = await supabase.from("kanban_task").select("*").eq("column_id", +columnId).order("position");

    if (error) throw error;

    return { tasks, error: null };
  } catch (error) {
    console.error("Error fetching Kanban tasks:", error);
    return { tasks: null, error };
  }
}

export async function getKanbanTasksByBoardId(boardId: string) {
  try {
    const supabase = await createClient();

    // Join with kanban_column to get tasks by board ID
    const { data: tasks, error } = await supabase
      .from("kanban_task")
      .select("*, kanban_column!inner(board_id)")
      .eq("kanban_column.board_id", +boardId)
      .order("position");

    if (error) throw error;

    return { tasks, error: null };
  } catch (error) {
    console.error("Error fetching Kanban tasks by board ID:", error);
    return { tasks: null, error };
  }
}

export async function getKanbanTask(taskId: string) {
  try {
    const supabase = await createClient();

    const { data: task, error } = await supabase.from("kanban_task").select("*").eq("id", +taskId).single();

    if (error) throw error;

    return { task, error: null };
  } catch (error) {
    console.error("Error fetching Kanban task:", error);
    return { task: null, error };
  }
}

export async function updateKanbanTask({
  taskId,
  title,
  description,
  priority,
  status,
  dueDate,
  tags,
  assignees,
  images,
  checklist,
}: {
  taskId: string;
  title?: string;
  description?: string;
  priority?: string;
  status?: string;
  dueDate?: string;
  tags?: string[];
  assignees?: string[];
  images?: string[];
  checklist?: { id: string; text: string; completed: boolean }[];
}) {
  try {
    const supabase = await createClient();

    const updates: any = {
      updated_at: new Date().toISOString(),
    };

    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (priority !== undefined) updates.priority = priority;
    if (status !== undefined) updates.status = status;
    if (dueDate !== undefined) updates.due_date = dueDate;

    const { data: task, error } = await supabase.from("kanban_task").update(updates).eq("id", +taskId).select().single();

    if (error) throw error;

    // Convert database task to application task
    const taskWithMetadata = convertDbTaskToAppTask(task, {
      tags,
      assignees,
      images,
      checklist,
    });

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { task: taskWithMetadata, error: null };
  } catch (error) {
    console.error("Error updating Kanban task:", error);
    return { task: null, error };
  }
}

export async function moveKanbanTask({ taskId, columnId, position }: { taskId: string; columnId: string; position: number }) {
  try {
    const supabase = await createClient();

    const { data: task, error } = await supabase
      .from("kanban_task")
      .update({
        column_id: +columnId,
        position,
        updated_at: new Date().toISOString(),
      })
      .eq("id", +taskId)
      .select()
      .single();

    if (error) throw error;

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { task, error: null };
  } catch (error) {
    console.error("Error moving Kanban task:", error);
    return { task: null, error };
  }
}

export async function deleteKanbanTask(taskId: string) {
  try {
    const supabase = await createClient();

    const { error } = await supabase.from("kanban_task").delete().eq("id", +taskId);

    if (error) throw error;

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { error: null };
  } catch (error) {
    console.error("Error deleting Kanban task:", error);
    return { error };
  }
}

// Tag Functions
export async function createKanbanTag({ name, color, boardId }: { name: string; color: string; boardId: string }) {
  try {
    const supabase = await createClient();

    const { data: tag, error } = await supabase
      .from("kanban_tag")
      .insert({
        name,
        color,
        board_id: +boardId, // Convert string to number
      })
      .select()
      .single();

    if (error) throw error;

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { tag, error: null };
  } catch (error) {
    console.error("Error creating Kanban tag:", error);
    return { tag: null, error };
  }
}

export async function getKanbanTags(boardId: string) {
  try {
    const supabase = await createClient();

    const { data: tags, error } = await supabase.from("kanban_tag").select("*").eq("board_id", +boardId);

    if (error) throw error;

    return { tags, error: null };
  } catch (error) {
    console.error("Error fetching Kanban tags:", error);
    return { tags: null, error };
  }
}

export async function updateKanbanTag({ tagId, name, color }: { tagId: string; name?: string; color?: string }) {
  try {
    const supabase = await createClient();

    const updates: any = {
      updated_at: new Date().toISOString(),
    };

    if (name !== undefined) updates.name = name;
    if (color !== undefined) updates.color = color;

    const { data: tag, error } = await supabase.from("kanban_tag").update(updates).eq("id", +tagId).select().single();

    if (error) throw error;

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { tag, error: null };
  } catch (error) {
    console.error("Error updating Kanban tag:", error);
    return { tag: null, error };
  }
}

export async function deleteKanbanTag(tagId: string) {
  try {
    const supabase = await createClient();

    const { error } = await supabase.from("kanban_tag").delete().eq("id", +tagId);

    if (error) throw error;

    revalidatePath(`/project/[projectname]/[tabname]/channelTypes/kanban`);
    return { error: null };
  } catch (error) {
    console.error("Error deleting Kanban tag:", error);
    return { error };
  }
}

// Utility Functions
export async function getFullKanbanBoard(boardId: string) {
  try {
    const supabase = await createClient();

    // Get the board
    const { data: board, error: boardError } = await supabase.from("kanban_board").select("*").eq("id", +boardId).single();

    if (boardError) throw boardError;

    // Get the columns
    const { data: columns, error: columnsError } = await supabase.from("kanban_column").select("*").eq("board_id", +boardId).order("position");

    if (columnsError) throw columnsError;

    // Get the tags
    const { data: tags, error: tagsError } = await supabase.from("kanban_tag").select("*").eq("board_id", +boardId);

    if (tagsError) throw tagsError;

    // Initialize tasksByColumn object
    const tasksByColumn: Record<string, any[]> = {};

    // Initialize with empty arrays for each column
    if (columns) {
      columns.forEach((column) => {
        tasksByColumn[column.id] = [];
      });

      // Fetch tasks for each column
      for (const column of columns) {
        const { data: columnTasks, error: tasksError } = await supabase.from("kanban_task").select("*").eq("column_id", column.id).order("position");

        if (tasksError) {
          console.error(`Error fetching tasks for column ${column.id}:`, tasksError);
          continue; // Skip this column if there's an error but continue with others
        }

        // Add tasks to the appropriate column
        if (columnTasks) {
          tasksByColumn[column.id] = columnTasks;
        }
      }
    }

    return {
      board,
      columns,
      tasksByColumn,
      tags,
      error: null,
    };
  } catch (error) {
    console.error("Error fetching full Kanban board:", error);
    return {
      board: null,
      columns: null,
      tasksByColumn: null,
      tags: null,
      error,
    };
  }
}

// Direct function to get full Kanban board data without using API routes
export async function getFullKanbanBoardDirect(boardId: string) {
  try {
    const supabase = await createClient();
    
    // Get the board
    const { data: board, error: boardError } = await supabase
      .from("kanban_board")
      .select("*")
      .eq("id", +boardId)
      .single();
    
    if (boardError) throw boardError;
    
    // Get the columns
    const { data: columns, error: columnsError } = await supabase
      .from("kanban_column")
      .select("*")
      .eq("board_id", +boardId)
      .order("position", { ascending: true });
    
    if (columnsError) throw columnsError;
    
    // Get the tasks
    const { data: tasks, error: tasksError } = await supabase
      .from("kanban_task")
      .select("*, kanban_task_tag(tag_id)")
      .eq("board_id", +boardId);
    
    if (tasksError) throw tasksError;
    
    // Get the tags
    const { data: tags, error: tagsError } = await supabase
      .from("kanban_tag")
      .select("*")
      .eq("board_id", +boardId);
    
    if (tagsError) throw tagsError;
    
    // Group tasks by column
    const tasksByColumn: Record<string, any[]> = {};
    for (const task of tasks) {
      const columnId = task.column_id.toString();
      if (!tasksByColumn[columnId]) {
        tasksByColumn[columnId] = [];
      }
      
      // Convert tag references to actual tag objects
      const taskTags = task.kanban_task_tag.map((tt: any) => {
        return tags.find((tag: any) => tag.id === tt.tag_id);
      }).filter(Boolean);
      
      tasksByColumn[columnId].push({
        ...task,
        tags: taskTags,
        kanban_task_tag: undefined,
      });
    }
    
    return {
      board,
      columns,
      tasksByColumn,
      tags,
      error: null,
    };
  } catch (error) {
    console.error("Error fetching Kanban board:", error);
    return { board: null, columns: [], tasksByColumn: {}, tags: [], error };
  }
}

// Function to initialize a Kanban board for a channel if it doesn't exist
export async function initializeKanbanBoard({ channelId, userId, name = "Kanban Board" }: { channelId: string; userId: string; name?: string }) {
  try {
    const { board: existingBoard } = await getKanbanBoardByChannelId(channelId);

    // If board already exists, return it
    if (existingBoard) {
      return await getFullKanbanBoard(existingBoard.id.toString());
    }

    // Create a new board
    const { board } = await createKanbanBoard({
      name,
      channelId,
      userId,
    });

    if (!board) {
      throw new Error("Failed to create Kanban board");
    }

    // Return the full board data
    return await getFullKanbanBoard(board.id.toString());
  } catch (error) {
    console.error("Error initializing Kanban board:", error);
    return {
      board: null,
      columns: null,
      tasksByColumn: null,
      tags: null,
      error,
    };
  }
}
