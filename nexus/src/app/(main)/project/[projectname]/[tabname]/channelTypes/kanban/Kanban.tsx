// A task board channel: loads the board (making one with three columns the first time), its
// columns, tasks, tags and who's on each task, then hands it all to the board on the page.
import { createClient } from "@/utils/supabase/server";
import { projectMembers } from "@/lib/workspace";
import TaskBoard, { type Task } from "./TaskBoard";

export default async function Kanban({ channelID }: { channelID: number }) {
  const supabase = await createClient();
  const { data: ch }: { data: any } = await supabase.from("project_channels").select("id, project_id, channel_name").eq("id", channelID).maybeSingle();
  let { data: board }: { data: any } = await supabase.from("kanban_board").select("*").eq("channel_id", channelID).maybeSingle();
  if (!board && ch) {
    const now = new Date().toISOString();
    const { data: made } = await supabase.from("kanban_board").insert({ project_id: ch.project_id, channel_id: channelID, title: ch.channel_name, created_at: now, updated_at: now } as any).select().single();
    board = made;
    if (board) {
      await supabase.from("kanban_column").insert(
        ["To Do", "In Progress", "Done"].map((title, i) => ({ board_id: board.id, title, color: ["#6B7280", "#4178E6", "#22C55E"][i], position: i, created_at: now, updated_at: now })) as any,
      );
    }
  }
  if (!board) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-1 px-6 text-center">
        <p className="ds-h3">Couldn&apos;t open this board</p>
        <p className="ds-meta">Try again in a moment.</p>
      </div>
    );
  }

  const [{ data: columns }, { data: tasks }, { data: tags }] = await Promise.all([
    supabase.from("kanban_column").select("id, title, color, position").eq("board_id", board.id),
    supabase.from("kanban_task").select("id, column_id, title, description, priority, due_date, position, created_at").eq("board_id", board.id),
    supabase.from("kanban_tag").select("id, name, color").eq("board_id", board.id),
  ]);
  const ids = (tasks || []).map((t: any) => t.id);
  const [{ data: taskTags }, { data: assignees }] = ids.length
    ? await Promise.all([supabase.from("kanban_task_tag").select("task_id, tag_id").in("task_id", ids), supabase.from("kanban_task_assignee").select("task_id, user_id").in("task_id", ids)])
    : [{ data: [] as any[] }, { data: [] as any[] }];
  const members = ch ? await projectMembers(ch.project_id) : [];

  const list: Task[] = ((tasks || []) as any[]).map((t) => ({
    id: t.id,
    column: t.column_id,
    title: t.title,
    description: t.description || "",
    priority: t.priority || "medium",
    due: t.due_date || null,
    position: t.position ?? 0,
    tags: (taskTags || []).filter((x: any) => x.task_id === t.id).map((x: any) => x.tag_id),
    people: (assignees || []).filter((x: any) => x.task_id === t.id).map((x: any) => x.user_id),
  }));

  return (
    <TaskBoard
      boardId={board.id}
      columns={((columns || []) as any[]).sort((a, b) => a.position - b.position)}
      tasks={list}
      tags={(tags || []) as any[]}
      members={members}
    />
  );
}
