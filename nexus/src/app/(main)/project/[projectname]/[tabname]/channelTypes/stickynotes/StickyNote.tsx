import { StickyNote as StickyNoteType } from "@/lib/store/stickynotes";
import { useState, useEffect, useCallback } from "react";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { useStickyNotes } from "@/lib/store/stickynotes";
import { createClient } from "@/utils/supabase/client";
import Draggable from "react-draggable";
import StickyNoteToolBar from "./StickyNoteToolBar";

export default function StickyNote({ note, className, onDrag }: { note: StickyNoteType; className?: string; onDrag?: (x: number) => void }) {
  const { updateStickyNote, deleteStickyNote } = useStickyNotes();
  const supabase = createClient();
  const [localContent, setLocalContent] = useState(note.content);
  const [isFocused, setIsFocused] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [resizeHandle, setResizeHandle] = useState<"topLeft" | "topRight" | "bottomLeft" | "bottomRight" | null>(null);
  const [size, setSize] = useState({ width: note.width || 200, height: note.height || 200 });

  const debouncedUpdateNote = useCallback(
    (() => {
      let timeoutId: NodeJS.Timeout;
      return (updatedNote: StickyNoteType) => {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          updateNote(updatedNote);
        }, 500);
      };
    })(),
    [],
  );

  useEffect(() => {
    setLocalContent(note.content);
  }, [note.content]);

  async function updateNote(updatedNote: StickyNoteType) {
    try {
      const { data, error } = await supabase
        .from("project_stickynotes")
        .update({
          title: updatedNote.title,
          content: updatedNote.content, // @ts-expect-error
          color: updatedNote.color,
          is_edited: true,
          is_pinned: updatedNote.is_pinned,
          width: updatedNote.width,
          height: updatedNote.height,
          x: updatedNote.x,
          y: updatedNote.y,
        })
        .eq("id", note.id);
      if (error) console.error(error);
    } catch (error) {
      console.error(error);
    }
  }

  const handleDrag = (_e: any, data: { x: number; y: number }) => {
    const updatedNote = { ...note, x: data.x, y: data.y };
    updateStickyNote(note.id, updatedNote);
    debouncedUpdateNote(updatedNote);
    onDrag?.(data.x);
  };

  const handleResizeStart = (e: React.MouseEvent, handle: "topLeft" | "topRight" | "bottomLeft" | "bottomRight") => {
    e.stopPropagation();
    setResizeHandle(handle);
    setIsResizing(true);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: note.width,
      height: note.height,
    });
  };

  const handleResizeMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizing || !resizeHandle) return;

      const deltaX = e.clientX - resizeStart.x;
      const deltaY = e.clientY - resizeStart.y;
      let newWidth = resizeStart.width;
      let newHeight = resizeStart.height;

      switch (resizeHandle) {
        case "topRight":
        case "bottomRight":
          newWidth = Math.max(200, resizeStart.width + deltaX);
          newHeight = Math.max(200, resizeStart.height + deltaY);
          break;
        case "topLeft":
        case "bottomLeft":
          newWidth = Math.max(200, resizeStart.width - deltaX);
          newHeight = Math.max(200, resizeStart.height + deltaY);
          break;
      }

      // Update note dimensions and save to database
      const updatedNote = {
        ...note,
        width: Math.round(newWidth),
        height: Math.round(newHeight),
      };
      setSize({ width: newWidth, height: newHeight });
      updateStickyNote(note.id, updatedNote);
      debouncedUpdateNote(updatedNote);
    },
    [isResizing, resizeHandle, resizeStart, note, updateStickyNote, debouncedUpdateNote],
  );

  const handleResizeEnd = useCallback(() => {
    if (isResizing) {
      setIsResizing(false);
      setResizeHandle(null);
    }
  }, [isResizing]);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener("mousemove", handleResizeMove);
      window.addEventListener("mouseup", handleResizeEnd);
    }
    return () => {
      window.removeEventListener("mousemove", handleResizeMove);
      window.removeEventListener("mouseup", handleResizeEnd);
    };
  }, [isResizing, handleResizeMove, handleResizeEnd]);

  const handleDelete = async () => {
    try {
      const { error } = await supabase.from("project_stickynotes").delete().eq("id", note.id);
      if (error) throw error;
      deleteStickyNote(note.id);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Draggable defaultPosition={{ x: note.x || 0, y: note.y || 0 }} onDrag={handleDrag} onStop={handleDrag} handle=".drag-handle" bounds="parent">
      <div
        className={`group absolute flex flex-col rounded-xl bg-sticky-default-bg p-4 shadow-lg transition-shadow duration-200 ease-in-out ${
          isFocused ? "ring-2 ring-primary shadow-xl" : ""
        } ${className}`}
        style={{
          width: `${size.width}px`,
          height: `${size.height}px`,
          transform: `translate(${note.x}px, ${note.y}px)`,
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={(e) => {
          // Only blur if clicking outside the note and its toolbar
          if (!e.currentTarget.contains(e.relatedTarget) && 
              !e.relatedTarget?.closest('.sticky-note-toolbar')) {
            setIsFocused(false);
          }
        }}
        tabIndex={0}
      >
        {/* Toolbar */}
        {isFocused && (
          <div className="sticky-note-toolbar absolute -top-14 left-0 right-0 flex justify-center">
            <StickyNoteToolBar className="z-[100]" />
          </div>
        )}

        {/* Resize Handles */}
        {isFocused && (
          <>
            <div
              className="absolute -left-1 -top-1 h-3 w-3 cursor-nw-resize rounded-full bg-primary"
              onMouseDown={(e) => handleResizeStart(e, "topLeft")}
            />
            <div
              className="absolute -right-1 -top-1 h-3 w-3 cursor-ne-resize rounded-full bg-primary"
              onMouseDown={(e) => handleResizeStart(e, "topRight")}
            />
            <div
              className="absolute -bottom-1 -left-1 h-3 w-3 cursor-sw-resize rounded-full bg-primary"
              onMouseDown={(e) => handleResizeStart(e, "bottomLeft")}
            />
            <div
              className="absolute -bottom-1 -right-1 h-3 w-3 cursor-se-resize rounded-full bg-primary"
              onMouseDown={(e) => handleResizeStart(e, "bottomRight")}
            />
          </>
        )}

        <textarea
          className={`scrollbar-hidden h-full max-h-full w-full max-w-full resize-none rounded-lg bg-transparent p-2 text-black focus:outline-none focus:ring-0 ${
            isFocused ? "cursor-text" : "cursor-default"
          }`}
          value={localContent}
          onChange={(e) => {
            const newContent = e.target.value;
            setLocalContent(newContent);
            const updatedNote = { ...note, content: newContent } as StickyNoteType;
            updateStickyNote(note.id, updatedNote);
            debouncedUpdateNote(updatedNote);
          }}
        />
      </div>
    </Draggable>
  );
}
