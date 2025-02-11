"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";

export default function CreateKanbanSection({ channelID, onClose }: { channelID: number; onClose: () => void }) {
  const [columnTitle, setColumnTitle] = useState("");
  const supabase = createClient();

  async function handleCreateColumn() {
    try {
      const { error } = await supabase.from("kanban_board_columns").insert([
        {
          channel_id: channelID,
          title: columnTitle,
        },
      ]);

      if (error) throw error;
      onClose();
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <>
      <div className={`no-scrollbar top-0 flex h-full w-full items-center justify-center overflow-hidden`}>
        <div className="flex h-max w-full flex-col space-y-4 overflow-hidden rounded-3xl border-2 border-blackLighter bg-black p-4">
          <h1 className="text-xl font-bold text-white">Column Title</h1>
          <input
            onChange={(e) => {
              setColumnTitle(e.target.value);
            }}
            placeholder="To Do"
            className="h-10 w-full rounded-3xl border border-transparent bg-blackLight p-4 text-white/50 placeholder:text-white/50 focus:border-white/50 focus:outline-none"
          />
          <div className="flex w-full justify-center">
            <button onClick={() => handleCreateColumn()} className="w-1/2 rounded-full bg-primary px-4 py-2 font-bold text-white">
              Create
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
