import { createClient } from "@/utils/supabase/server";

// components
import KanbanCanvas from "@/app/(main)/project/[projectname]/[tabname]/channelTypes/kanban/KanbanCanvas";
import InitKanban from "@/lib/store/initialize/InitKanban";
import { getKanbanBoardByChannelIdDirect, getFullKanbanBoardDirect } from "@/lib/api/kanban-direct";
import { KanbanColumn } from "@/lib/store/zustand/kanban";

export default async function Kanban({ channelID }: { channelID: number }) {
  const supabase = await createClient();
  const channelIdStr = channelID.toString();

  // Fetch the kanban board if it exists or initialize a new one
  const { board } = await getKanbanBoardByChannelIdDirect(channelIdStr);
  
  // If we have a board, get the full board data
  if (board) {
    const kanbanBoardData = await getFullKanbanBoardDirect(board.id.toString());
    
    if (kanbanBoardData && kanbanBoardData.board && kanbanBoardData.columns) {
      // Map the columns and tasks to the expected format
      const formattedColumns = kanbanBoardData.columns.map((column) => {
        // Get tasks for this column
        const columnTasks = kanbanBoardData.tasksByColumn && kanbanBoardData.tasksByColumn[column.id] || [];
  
        // Map tasks to the format expected by the Zustand store
        const formattedTasks = columnTasks.map((task: any) => ({
          id: task.id.toString(),
          title: task.title,
          description: task.description || "",
          tags: task.kanban_task_tag?.map((tag: any) => tag.tag_id.toString()) || [],
          assignees: [], // These would need to be populated with actual assignee data
          dueDate: task.due_date,
          createdAt: task.created_at,
          priority: task.priority,
          status: task.status,
          position: task.position,
          images: task.images || [],
          checklist: task.checklist || [],
        }));
  
        return {
          id: column.id.toString(),
          title: column.title,
          color: column.color || "#3a3a3a",
          position: column.position,
          tasks: formattedTasks,
        };
      });
  
      return (
        <div className="flex h-full flex-col">
          <div className="w-full flex-1">
            {/* Initialize the Kanban store with the channel ID */}
            <InitKanban channelId={channelIdStr} />
  
            {/* Render the Kanban board */}
            <KanbanCanvas channelID={channelIdStr} />
          </div>
        </div>
      );
    }
  }

  // Fallback if initialization didn't return data
  return (
    <div className="flex h-full flex-col">
      <div className="w-full flex-1">
        {/* Initialize the Kanban store with the channel ID */}
        <InitKanban channelId={channelIdStr} />

        {/* Render the Kanban board */}
        <KanbanCanvas channelID={channelIdStr} />
      </div>
    </div>
  );
}
