"use server"

import { createClient } from '@/utils/supabase/server';
import { getProjectInfo } from '@/lib/api/projects';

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
    
    // console.log("Fetched board:", board);
    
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
    
    // console.log("Fetched columns:", columns);
    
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

export async function updateKanbanTaskDirect({
  taskId,
  task,
  columnId,
  boardId,
  position
}: {
  taskId?: string;
  task: any;
  columnId: string;
  boardId: string;
  position?: string | number;
}) {
  try {
    const supabase = await createClient();
    
    // Check user authentication
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { task: null, error: 'Unauthorized' };
    }
    
    // Safely parse numbers to avoid NaN
    const parseIntSafe = (value: string | number | undefined, defaultValue: number = 0): number => {
      if (value === undefined) return defaultValue;
      const parsed = typeof value === 'string' ? parseInt(value, 10) : value;
      return isNaN(parsed) ? defaultValue : parsed;
    };
    
    const boardIdNum = parseIntSafe(boardId);
    const columnIdNum = parseIntSafe(columnId);
    const positionNum = position !== undefined ? parseIntSafe(position.toString()) : undefined;
    
    console.log("Parsed numbers:", { boardIdNum, columnIdNum, positionNum, taskId });
    
    let taskIdToUse = taskId;
    
    if (taskIdToUse) {
      // Update existing task
      const updates = {
        ...(task.title !== undefined && { title: task.title }),
        ...(task.description !== undefined && { description: task.description }),
        ...(task.dueDate !== undefined && { due_date: task.dueDate }),
        ...(task.priority !== undefined && { priority: task.priority }),
        ...(task.position !== undefined && { position: positionNum }),
        ...(task.status !== undefined && { status: task.status }),
      };
      
      // Convert taskId to number safely
      const taskIdNum = parseIntSafe(taskIdToUse);
      if (isNaN(taskIdNum) || taskIdNum <= 0) {
        console.error("Invalid taskId:", taskIdToUse);
        return { task: null, error: "Invalid task ID" };
      }
      
      // Update the task
      const { data: updatedTask, error } = await supabase
        .from("kanban_task")
        .update(updates)
        .eq("id", taskIdNum)
        .select()
        .single();
      
      if (error) {
        console.error("Error updating task:", error, { updates, taskIdNum });
        throw error;
      }
      
      // If there are tags, update them (remove existing, add new)
      if (task.tags && Array.isArray(task.tags)) {
        // First remove all existing tag associations
        await supabase
          .from("kanban_task_tag")
          .delete()
          .eq("task_id", taskIdNum);
        
        // Then add the new ones
        if (task.tags.length > 0) {
          const tagLinks = task.tags.map((tag: any) => ({
            task_id: taskIdNum,
            tag_id: parseIntSafe(tag.id),
          }));
          
          await supabase.from("kanban_task_tag").insert(tagLinks);
        }
      }
      
      // If there are assignees, update them (remove existing, add new)
      if (task.assignees && Array.isArray(task.assignees)) {
        console.log("Processing assignees for existing task:", task.assignees);
        
        // First remove all existing assignee associations
        await supabase
          .from("kanban_task_assignee")
          .delete()
          .eq("task_id", taskIdNum);
        
        // Then add the new ones
        if (task.assignees.length > 0) {
          // Process assignees one by one for better reliability
          for (const assignee of task.assignees) {
            console.log("Processing assignee:", assignee);
            // Ensure we're getting the correct id - some might use id, others user_id
            const userId = assignee.id || assignee.user_id;
            console.log("Using user ID:", userId);
            
            if (userId) {
              const result = await addTaskAssignee(taskIdNum, userId);
              if (!result.success) {
                console.error(`Failed to add assignee ${userId} to task ${taskIdNum}:`, result.error);
              }
            }
          }
        }
      } else {
        console.log("No assignees to process for task:", taskId);
      }
      
      return { task: updatedTask, error: null };
    } else {
      // Create new task
      const newTask = {
        title: task.title,
        description: task.description || '',
        column_id: columnIdNum,
        board_id: boardIdNum,
        position: positionNum !== undefined ? positionNum : 0, // Default to 0 if undefined
        priority: task.priority,
        status: task.status,
        due_date: task.dueDate,
        // Removing images as it might not exist in the database
        // images: task.images || [],
        // Removing checklist as it doesn't exist in the database
        // checklist: task.checklist || [],
        created_at: new Date().toISOString(),
      };
      
      // Create the task
      const { data: createdTask, error } = await supabase
        .from("kanban_task")
        .insert(newTask)
        .select()
        .single();
      
      if (error) {
        console.error("Error creating task:", error, { newTask });
        throw error;
      }
      
      // If there are tags, add them
      if (task.tags && Array.isArray(task.tags) && task.tags.length > 0) {
        const tagLinks = task.tags.map((tag: any) => ({
          task_id: createdTask.id,
          tag_id: parseIntSafe(tag.id),
        }));
        
        await supabase.from("kanban_task_tag").insert(tagLinks);
      }
      
      // If there are assignees, add them
      if (task.assignees && Array.isArray(task.assignees) && task.assignees.length > 0) {
        console.log("Processing assignees for new task:", task.assignees);
        
        // Process assignees one by one for better reliability
        for (const assignee of task.assignees) {
          console.log("Processing assignee:", assignee);
          // Ensure we're getting the correct id - some might use id, others user_id
          const userId = assignee.id || assignee.user_id;
          console.log("Using user ID:", userId);
          
          if (userId) {
            const result = await addTaskAssignee(createdTask.id, userId);
            if (!result.success) {
              console.error(`Failed to add assignee ${userId} to task ${createdTask.id}:`, result.error);
            }
          }
        }
      } else {
        console.log("No assignees for new task");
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

// Utility Functions
export async function initializeKanbanBoard({ channelId, userId, name = "Kanban Board" }: { channelId: string; userId: string; name?: string }) {
  try {
    console.log("Initializing kanban board for channel:", channelId);
    
    // First check if a board already exists for this channel
    const existingBoard = await getKanbanBoardByChannelIdDirect(channelId);
    
    if (existingBoard && existingBoard.board) {
      console.log("Board already exists for channel", channelId);
      
      // Get the full board data including columns and tasks
      const fullBoard = await getFullKanbanBoardDirect(existingBoard.board.id.toString());
      return fullBoard;
    }
    
    // If no board exists, create a new one
    console.log("Creating new board for channel", channelId);
    const supabase = await createClient();
    
    // Create the board
    const { data: board, error: boardError } = await supabase
      .from("kanban_board")
      .insert({
        channel_id: parseInt(channelId),
        title: name,
        project_id: 1, // Default project ID, adjust as needed
      })
      .select()
      .single();
    
    if (boardError) {
      console.error("Error creating kanban board:", boardError);
      throw boardError;
    }
    
    console.log("Created board:", board);
    
    // Create default columns
    const defaultColumns = [
      { title: "To Do", board_id: board.id, position: 0, color: "#3a3a3a" },
      { title: "In Progress", board_id: board.id, position: 1, color: "#3a3a3a" },
      { title: "Done", board_id: board.id, position: 2, color: "#3a3a3a" },
    ];
    
    const { data: columns, error: columnsError } = await supabase
      .from("kanban_column")
      .insert(defaultColumns)
      .select();
    
    if (columnsError) {
      console.error("Error creating kanban columns:", columnsError);
      throw columnsError;
    }
    
    console.log("Created columns:", columns);
    
    // Create default tags
    const defaultTags = [
      { name: "Bug", board_id: board.id, color: "#e11d48" },
      { name: "Feature", board_id: board.id, color: "#8b5cf6" },
      { name: "Enhancement", board_id: board.id, color: "#10b981" },
    ];
    
    const { data: tags, error: tagsError } = await supabase
      .from("kanban_tag")
      .insert(defaultTags)
      .select();
    
    if (tagsError) {
      console.error("Error creating kanban tags:", tagsError);
      throw tagsError;
    }
    
    console.log("Created tags:", tags);
    
    // Return the full board data
    return {
      board,
      columns,
      tasksByColumn: {},
      tags,
      error: null
    };
  } catch (error) {
    console.error("Error initializing kanban board:", error);
    return { error };
  }
}

export async function addTaskAssignee(taskId: string | number, userId: string | number) {
  try {
    const supabase = await createClient();
    
    // Convert taskId to number, but keep userId as string since that's what the table expects
    const taskIdNum = typeof taskId === 'string' ? parseInt(taskId, 10) : taskId;
    // If userId is a number, convert it to string
    const userIdStr = userId.toString();
    
    console.log("Adding assignee to task", { taskId: taskIdNum, userId: userIdStr });
    
    // Insert the relationship
    const { data, error } = await supabase
      .from("kanban_task_assignee")
      .insert({
        task_id: taskIdNum,
        user_id: userIdStr
      });
    
    if (error) {
      console.error("Failed to add assignee:", error);
      return { success: false, error };
    }
    
    console.log("Assignee added successfully", data);
    return { success: true, data };
  } catch (error) {
    console.error("Error in addTaskAssignee:", error);
    return { success: false, error };
  }
}

export async function getTasksByUserID(user_id: string) {
  try {
    /*
    name: "Landing",
    time: "Thurs 9:00PM",
    priority: "mid",
    actions: "action",
    */
    const supabase = await createClient();
    
    const { data: taskAssignments, error: tasksError } = await supabase
      .from("kanban_task_assignee")
      .select("task_id, kanban_task!kanban_task_assignee_task_id_fkey(id, title, due_date, priority, created_at, kanban_board!kanban_task_board_id_fkey(project_id))")
      .eq("user_id", user_id);
    
    if (tasksError) throw tasksError;
    
    console.log("Raw task assignments:", taskAssignments);

    // Create an array of promises
    const taskPromises = taskAssignments.map(async assignment => {
      const task = assignment.kanban_task;
      const projectId = task?.kanban_board?.project_id;
      
      // Get project name safely
      let projectName = "Project";
      try {
        if (projectId) {
          const projectInfo = await getProjectInfo(projectId);
          projectName = projectInfo?.name || "Project";
        }
      } catch (err) {
        console.error("Error fetching project info:", err);
      }
      
      return {
        id: task?.id,
        name: task?.title || "Untitled Task",
        time: task?.due_date || "No due date",
        priority: task?.priority || "medium",
        actions: "action",
        project: projectName
      };
    });

    // Await all promises to resolve
    const formattedTasks = await Promise.all(taskPromises);

    console.log("Formatted tasks:", formattedTasks);
    
    return { tasks: formattedTasks, error: null };
  } catch (error){
    console.error("Error fetching tasks", error);
    return { tasks: [], error };
  }
}

export async function getProjectTasks(projectId: number) {
  try {
    const supabase = await createClient();
    let projectTasks: any = [];
    
    const { data: tasks, error: tasksError } = await supabase
      .from("kanban_board")
      .select("id, projects!kanban_board_project_id_fkey(id, name)")
      .eq("project_id", projectId);
    
    if (tasksError) throw tasksError;

    for (const task of tasks) {
      const { data: taskAssignments, error: taskAssignmentsError } = await supabase
        .from("kanban_task")
        .select("id, title, due_date, created_at, priority ")
        .eq("board_id", task.id);
      
      if (taskAssignmentsError) throw taskAssignmentsError;
      
      projectTasks.push( {
        id: taskAssignments[0].id,
        name: taskAssignments[0].title,
        time: taskAssignments[0].due_date,
        priority: taskAssignments[0].priority,
        actions: "action",
        project: task.projects.name,
      });
    }
    
    console.log("Raw tasks:", tasks);
    
    return { projectTasks: projectTasks , error: null };
  } catch (error) {
    console.error("Error fetching project tasks:", error);
    return { tasks: [], error };
  }
}

export async function getUserProjectTasks(userId: string, projectId: string | number) {
  try {
    const supabase = await createClient();
    
    // Convert projectId to number if it's a string
    const projectIdNum = typeof projectId === 'string' ? parseInt(projectId, 10) : projectId;
    
    // First get all boards associated with this project
    const { data: projectBoards, error: boardsError } = await supabase
      .from("kanban_board")
      .select("id")
      .eq("project_id", projectIdNum);
    
    if (boardsError) {
      console.error("Error fetching project boards:", boardsError);
      return { projectTasks: [], error: boardsError };
    }
    
    if (!projectBoards || projectBoards.length === 0) {
      console.log("No boards found for project:", projectIdNum);
      return { projectTasks: [], error: null };
    }
    
    // Get board IDs as an array
    const boardIds = projectBoards.map(board => board.id);
    console.log("Project boards:", boardIds);
    
    // Get all tasks assigned to this user with their details
    const { data: assigneeTasks, error: assigneeTasksError } = await supabase
      .from("kanban_task_assignee")
      .select("task_id, kanban_task!kanban_task_assignee_task_id_fkey(id, title, description, due_date, priority, created_at, board_id, column_id, status)")
      .eq("user_id", userId);
    
    if (assigneeTasksError) {
      console.error("Error fetching user tasks:", assigneeTasksError);
      return { projectTasks: [], error: assigneeTasksError };
    }
    
    if (!assigneeTasks || assigneeTasks.length === 0) {
      console.log("No tasks found for user:", userId);
      return { projectTasks: [], error: null };
    }
    
    console.log("All user tasks:", assigneeTasks);
    
    // Filter the tasks to only include those belonging to the boards in our project
    const projectTasks = assigneeTasks.filter(task => 
      task.kanban_task && boardIds.includes(task.kanban_task.board_id!)
    );
    
    console.log(`Found ${projectTasks.length} tasks for user ${userId} in project ${projectIdNum}`);
    
    // Format the tasks for the frontend
    const formattedTasks = projectTasks.map(task => {
      const taskData = task.kanban_task;
      return {
        id: taskData.id,
        name: taskData.title || "Untitled Task",
        description: taskData.description || "",
        time: taskData.due_date || "No due date",
        priority: taskData.priority || "medium",
        status: taskData.status || "in-progress",
        actions: "action",
        project: "Project", // This could be replaced with actual project name if needed
        columnId: taskData.column_id,
        boardId: taskData.board_id,
        createdAt: taskData.created_at
      };
    });

    console.log("Formatted tasks:", formattedTasks)
    
    return { projectTasks: formattedTasks, error: null };
  } catch (error) {
    console.error("Error in getUserProjectTasks:", error);
    return { projectTasks: [], error };
  }
}