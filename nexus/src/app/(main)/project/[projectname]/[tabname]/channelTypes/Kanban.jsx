"use client";
import { createClient } from "@/utils/supabase/client";

// componenets
import KanbanClient from "@/app/(main)/project/[projectname]/[tabname]/channelTypes/KanbanClient";

export default async function Kanban({ prjName, category, chName }) {
  const supabase = createClient();

  const getBoards = async () => {
    if (!prjName || !category || !chName) {
      console.warn("Missing data for search:", { prjName, category, chName });
      return [];
    }
    try {
      const { data, error } = await supabase.from("kanban_board").select("*").eq("identifier", `${prjName}_${category}_${chName}`);
      if (error) {
        console.error("Error fetching boards:", error);
        return [];
      }
      return data || [];
    } catch (error) {
      console.error("Error in getBoards function:", error);
      return [];
    }
  };

  const getNumSections = async () => {
    try {
      const { data, error } = await supabase.from("kanban_board").select("sectionTitle").eq("identifier", `${prjName}_${category}_${chName}`);
      if (error) {
        console.error(error);
        return 0;
      }
      return data.length;
    } catch (error) {
      console.error(error);
      return 0;
    }
  };

  const boards = await getBoards();
  const numSections = await getNumSections();

  return <KanbanClient prjName={prjName} category={category} chName={chName} boards={boards} numSections={numSections} />;
}
