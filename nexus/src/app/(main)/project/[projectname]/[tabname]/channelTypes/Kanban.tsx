import { createClient } from "@/utils/supabase/server";

// componenets
import KanbanClient from "@/app/(main)/project/[projectname]/[tabname]/channelTypes/KanbanClient";

export default async function Kanban({ channelID }: { channelID: number }) {
  const supabase = await createClient();

  const { data: boards, error: boardsError } = await supabase
    .from("kanban_board")
    .select("*, project_channels!kanban_board_paired_channel_fkey(*), kanban_board_columns!kanban_board_column_fkey(*)");
  if (boardsError) {
    console.log(boardsError);
  }
  const numSections = boards?.length;

  return <KanbanClient channelID={channelID} boards={boards} numSections={numSections as number} />;
}
