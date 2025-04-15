"use client";

import { useState } from "react";
import { getKanbanBoardByChannelIdDirect, updateKanbanColumnDirect } from "@/lib/api/kanban-direct";
import { Button, Input } from "@heroui/react";
import { useKanbanStore } from "@/lib/store/zustand/kanban";

export default function CreateKanbanSection({ channelID, onClose }: { channelID: number; onClose: () => void }) {
  const [columnTitle, setColumnTitle] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { boards } = useKanbanStore();

  async function handleCreateColumn() {
    try {
      setIsLoading(true);

      // Get the board associated with this channel
      const { board } = await getKanbanBoardByChannelIdDirect(channelID.toString());

      if (!board) {
        throw new Error("Could not find kanban board for this channel");
      }

      const boardId = board.id.toString();
      
      // Get the position from the store if available, otherwise default to 0
      let position = "0";
      if (boards && boards[boardId] && boards[boardId].columns) {
        position = boards[boardId].columns.length.toString();
      }

      // Create the column using direct function
      await updateKanbanColumnDirect(
        boardId,
        columnTitle,
        "", // Empty string for columnId when creating a new column
        position
      );

      onClose();
    } catch (error) {
      console.error("Error creating column:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-4 bg-black p-4">
      <h2 className="text-xl font-bold text-white">Create New Column</h2>
      <input
        type="text"
        placeholder="Enter column title"
        value={columnTitle}
        onChange={(e) => setColumnTitle(e.target.value)}
        className="w-full rounded-lg bg-blackLight p-2 text-white focus:outline-none focus:ring-2"
      />
      <div className="flex justify-end space-x-2 text-white">
        <Button color="danger" variant="light" onPress={onClose}>
          Cancel
        </Button>
        <Button color="primary" onPress={handleCreateColumn} isLoading={isLoading} isDisabled={!columnTitle.trim()}>
          Create
        </Button>
      </div>
    </div>
  );
}
