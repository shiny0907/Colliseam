"use client";

import { useState } from "react";
import { createKanbanColumn, getKanbanBoardByChannelId, getKanbanColumns } from "@/lib/api/kanban";
import { Button, Input } from "@heroui/react";

export default function CreateKanbanSection({ channelID, onClose }: { channelID: number; onClose: () => void }) {
  const [columnTitle, setColumnTitle] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleCreateColumn() {
    try {
      setIsLoading(true);

      // Get the board associated with this channel
      const { board } = await getKanbanBoardByChannelId(channelID.toString());

      if (!board) {
        throw new Error("Could not find kanban board for this channel");
      }

      // Get the columns to determine the position
      const { columns } = await getKanbanColumns(board.id.toString());
      const position = columns ? columns.length : 0;

      // Create the column
      await createKanbanColumn({
        title: columnTitle,
        boardId: board.id.toString(),
        position: position,
      });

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
