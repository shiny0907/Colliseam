"use client";
import { useEffect, useState, useRef, useCallback } from "react";
import { useUser } from "@/lib/store/zustand/user";
import { useStickyNotes, StickyNote as StickyNoteType } from "@/lib/store/zustand/stickynotes";
import StickyNote from "./StickyNote";
import StickyNoteCanvasToolBar from "./StickyNoteCanvasToolBar";
import { createClient } from "@/utils/supabase/client";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";

export default function StickyNoteCanvas({ channelID }: { channelID: number }) {
  const { notes, addStickyNote, updateStickyNote, deleteStickyNote, pinStickyNote, unpinStickyNote } = useStickyNotes();
  const { user } = useUser();
  const [isLoading, setIsLoading] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [showGrid, setShowGrid] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();
  let subscription: any;

  const handleScroll = useCallback((x: number) => {
    if (containerRef.current) {
      const container = containerRef.current;
      const rightEdge = container.scrollLeft + container.clientWidth;
      if (x > rightEdge - 200) {
        // Start scrolling when note is 200px from right edge
        const newScrollLeft = Math.min(container.scrollLeft + 100, container.scrollWidth - container.clientWidth);
        container.scrollTo({ left: newScrollLeft, behavior: "smooth" });
      }
    }
  }, []);

  async function addNote() {
    if (!cursorPos) return;

    try {
      const { error } = await supabase
        .from("project_stickynotes")
        .insert([
          {
            title: "",
            content: " ",
            creator: user?.id,
            channel_parent: channelID,
            x: 140,
            y: 130,
            width: 200,
            height: 200,
          },
        ])
        .select();
      if (error) throw error;
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    if (!channelID) return;

    setIsLoading(false);
    subscription = supabase
      .channel(`stickynotes:${channelID}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "project_stickynotes",
          filter: `channel_parent=eq.${channelID}`,
        },
        async (payload) => {
          console.log("🟢 INSERT Event Received:", {
            payload,
            // optimisticIds,
            // isOptimistic: optimisticIds.includes(payload.new.id?.toString()),
          });

          // Add message from other users
          if (!notes.some((n) => n.id?.toString() === payload.new.id?.toString())) {
            const newStickyNote = {
              ...payload.new,
            };
            addStickyNote(newStickyNote as StickyNoteType);
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "project_stickynotes",
        },
        async (payload) => {
          console.log("🔴 DELETE Event Received:", payload);
          // Check if the deleted note belongs to this channel
          // if (payload.old.channel_parent === channelID) {
          deleteStickyNote(payload.old.id);
          // }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "project_stickynotes",
          filter: `channel_parent=eq.${channelID}`,
        },
        async (payload) => {
          console.log("🔄 UPDATE Event Received:", payload);
          const newNote = payload.new as StickyNoteType;
          updateStickyNote(newNote.id, newNote);
        },
      )
      .subscribe();

    return () => {
      subscription?.unsubscribe();
    };
  }, [channelID]);

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      <ContextMenu>
        <ContextMenuTrigger>
          <div
            ref={containerRef}
            className="scrollbar-hidden relative h-[200vh] w-[200vw] flex-1 overflow-auto bg-blackLight p-4"
            onMouseMove={(e) => {
              const container = e.currentTarget;
              const rect = container.getBoundingClientRect();
              const x = e.pageX - rect.left + container.scrollLeft;
              const y = e.pageY - rect.top + container.scrollTop;
              setCursorPos({ x, y });
            }}
            onContextMenu={(e) => {
              const container = e.currentTarget;
              const rect = container.getBoundingClientRect();
              const x = e.pageX - rect.left + container.scrollLeft;
              const y = e.pageY - rect.top + container.scrollTop;
              setCursorPos({ x, y });
            }}
            style={{
              backgroundImage: showGrid
                ? `
                linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px)
              `
                : "none",
              backgroundSize: "20px 20px",
            }}
          >
            <div className="fixed bottom-4 right-4 z-[100] flex items-center gap-4">
              <button
                onClick={() => setShowGrid(!showGrid)}
                className="rounded bg-blackLight/80 px-3 py-1 text-sm text-white/50 transition-colors hover:bg-blackLight/90 hover:text-white/80"
              >
                {showGrid ? "Hide Grid" : "Show Grid"}
              </button>
              <div className="rounded bg-blackLight/80 px-2 py-1 text-sm text-white/50">
                {Math.round(cursorPos.x)}x, {Math.round(cursorPos.y)}y
              </div>
            </div>

            <div className="fixed bottom-4 left-0 right-0 z-[100] flex justify-center">
              <StickyNoteCanvasToolBar className="z-[100]" />
            </div>

            <div className="relative h-full w-full">
              {isLoading ? (
                "Loading..."
              ) : notes?.length ? (
                notes?.map((note) => <StickyNote key={note.id} note={note} className={``} onDrag={(x) => handleScroll(x)} />)
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <p className="font-bold text-white">No notes yet</p>
                </div>
              )}
            </div>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent className="z-[9999] border border-blackLighter bg-blackLight text-white/50">
          <ContextMenuItem className="cursor-pointer hover:bg-sticky-purple-hover" onClick={addNote}>
            Add Sticky Note
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}
