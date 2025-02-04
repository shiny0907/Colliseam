"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { createClient } from "@/utils/supabase/client";
import { usePathname } from "next/navigation";

// componenets
import TaskCard from "@/app/(main)/project/components/taskCard";
import CreateKanbanSection from "@/app/(main)/project/[projectname]/[tabname]/components/modals/CreateKanbanSection";
import KanbanClient from "@/app/(main)/project/[projectname]/[tabname]/channelTypes/KanbanClient";
import CreateTask from "@/app/(main)/project/[projectname]/[tabname]/components/modals/CreateTask";

import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";

// svg icons
import kanban from "../../../../../../../public/icons/project-kanban.svg";

export default async function Kanban({ prjName, category, chName }) {
  const supabase = createClient();

  const getBoards = async () => {
    if (!prjName || !category || !chName) {
      console.warn("Missing data for search:", { prjName, category, chName });
      return [];
    }
    try {
      const { data, error } = await supabase
        .from("kanban_board")
        .select("*")
        .eq("identifier", `${prjName}_${category}_${chName}`);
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
      const { data, error } = await supabase
        .from("kanban_board")
        .select("sectionTitle")
        .eq("identifier", `${prjName}_${category}_${chName}`);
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

  return (
    <KanbanClient
      prjName={prjName}
      category={category}
      chName={chName}
      boards={boards}
      numSections={numSections}
    />
  );
}
