import { createClient } from "@/utils/supabase/server";

// components
import KanbanCanvas from "@/app/(main)/project/[projectname]/[tabname]/channelTypes/kanban/KanbanCanvas";
import InitKanban from "@/lib/store/initialize/InitKanban";
import { initializeKanbanBoard } from "@/lib/api/kanban";
import { KanbanColumn } from "@/lib/store/zustand/kanban";

export default async function Kanban({ channelID }: { channelID: number }) {
  const supabase = await createClient();

  // Initialize the kanban board if it doesn't exist
  const kanbanBoardData = await initializeKanbanBoard({
    channelId: channelID.toString(),
    userId: "system", // This is a fallback, normally user ID would come from auth
    name: "Kanban Board",
  });

  // If we have data from initialization, use it directly
  if (kanbanBoardData && kanbanBoardData.board && kanbanBoardData.columns) {
    // Map the columns and tasks to the expected format
    const formattedColumns = kanbanBoardData.columns.map((column) => {
      const columnTasks = kanbanBoardData.tasksByColumn[column.id] || [];

      // Map tasks to the format expected by the Zustand store
      const formattedTasks = columnTasks.map((task) => ({
        id: task.id.toString(),
        title: task.title,
        description: task.description || "",
        tags: [], // These would need to be populated with actual tag data
        assignees: [], // These would need to be populated with actual assignee data
        dueDate: task.due_date,
        createdAt: task.created_at,
        images: [],
        checklist: [],
      }));

      return {
        id: column.id.toString(),
        title: column.title,
        color: column.color || "#3a3a3a",
        tasks: formattedTasks,
      };
    });

    return (
      <div className="flex h-full flex-col">
        {/* <div className="border-b border-blackLight px-5 py-[1.14rem]">
          <h1 className="text-2xl font-bold">Kanban</h1>
        </div> */}
        <div className="w-full flex-1">
          {/* Initialize the Kanban store with the channel ID */}
          <InitKanban channelId={channelID.toString()} initialData={kanbanBoardData.board} columns={formattedColumns} />

          {/* Render the Kanban board */}
          <KanbanCanvas channelID={channelID.toString()} />
        </div>
      </div>
    );
  }

  // Fallback if initialization didn't return data
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-blackLight px-5 py-[1.14rem]">
        <h1 className="text-2xl font-bold">Kanban</h1>
      </div>
      <div className="w-full flex-1">
        {/* Initialize the Kanban store with the channel ID */}
        <InitKanban channelId={channelID.toString()} />

        {/* Render the Kanban board */}
        <KanbanCanvas channelID={channelID.toString()} />
      </div>
    </div>
  );
}
