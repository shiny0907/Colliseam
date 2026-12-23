"use client";
import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { ImagePlus, X } from "lucide-react";

export function BlackLightInput({ ...props }: { [key: string]: any }) {
  return (
    <input
      {...props}
      className={`ds-input ${props.className || ""}`}
    />
  );
}

export function BlackLightTextArea({ ...props }: { [key: string]: any }) {
  return (
    <textarea
      {...props}
      className={`ds-textarea scrollbar-thin ${props.className || ""}`}
    />
  );
}

export type ContentBlock = {
  id: string;
  type: "text" | "image";
  content: string;
  position: number; // Order for maintaining position
};

type PostInputProps = {
  value: ContentBlock[];
  onChange: (blocks: ContentBlock[]) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  maxHeight?: string;
  /** Extra controls at the right end of the toolbar (for example tags and a Post button). */
  footer?: React.ReactNode;
  /** "bare" drops the gray box, for an editor that sits straight on a card. */
  variant?: "boxed" | "bare";
};

export function PostInput({
  value,
  onChange,
  placeholder = "Write something...",
  className = "",
  disabled = false,
  maxHeight = "300px",
  footer,
  variant = "boxed",
}: PostInputProps) {
  const bare = variant === "bare";
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});
  const [activeTextBlockId, setActiveTextBlockId] = useState<string | null>(null);
  const [cursorPosition, setCursorPosition] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Generate a unique ID for a new content block
  const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  };

  // Get the next position value for a new block
  const getNextPosition = () => {
    return value.length > 0 ? Math.max(...value.map((block) => block.position)) + 1 : 0;
  };

  // Sort blocks by position
  const sortedBlocks = [...value].sort((a, b) => a.position - b.position);

  // Handle text changes
  const handleTextChange = (id: string, text: string) => {
    const newBlocks = value.map((block) => {
      if (block.id === id && block.type === "text") {
        return { ...block, content: text };
      }
      return block;
    });

    onChange(newBlocks);
  };

  // Handle focus on a text block
  const handleTextFocus = (id: string, textarea: HTMLTextAreaElement) => {
    setActiveTextBlockId(id);
    setCursorPosition(textarea.selectionStart);
  };

  // Handle cursor position changes
  const handleSelectionChange = (id: string, textarea: HTMLTextAreaElement) => {
    if (activeTextBlockId === id) {
      setCursorPosition(textarea.selectionStart);
    }
  };

  // Handle key down in text blocks
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>, blockId: string, blockIndex: number) => {
    // Handle Enter key to split text block and insert a new one
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();

      const textArea = e.currentTarget;
      const cursorPos = textArea.selectionStart;
      const currentText = textArea.value;

      const textBefore = currentText.substring(0, cursorPos);
      const textAfter = currentText.substring(cursorPos);

      // Update the current block with text before cursor
      const currentBlock = value.find((block) => block.id === blockId);
      if (!currentBlock || currentBlock.type !== "text") return;

      // Find the current block's position
      const currentPosition = currentBlock.position;

      // Generate a new block with text after cursor
      const newBlock: ContentBlock = {
        id: generateId(),
        type: "text",
        content: textAfter,
        position: currentPosition + 0.5, // Insert between current and next
      };

      // Update the current block with only text before cursor
      const updatedBlocks = value.map((block) => {
        if (block.id === blockId) {
          return { ...block, content: textBefore };
        }
        return block;
      });

      // Add the new block
      onChange([...updatedBlocks, newBlock]);

      // After the state updates, focus on the new block
      setTimeout(() => {
        const newTextArea = textareaRefs.current[newBlock.id];
        if (newTextArea) {
          newTextArea.focus();
        }
      }, 0);
    }

    // Handle backspace at the beginning of a text block to merge with previous block
    if (e.key === "Backspace" && e.currentTarget.selectionStart === 0 && e.currentTarget.selectionEnd === 0) {
      // Find the current block and its index in the sorted blocks
      const currentBlock = value.find((block) => block.id === blockId);
      if (!currentBlock || currentBlock.type !== "text") return;

      const sortedBlocksArray = sortedBlocks;
      const currentBlockIndex = sortedBlocksArray.findIndex((block) => block.id === blockId);

      // If this is not the first block, find the previous text block
      if (currentBlockIndex > 0) {
        // Look backwards for the previous text block
        let prevTextBlockIndex = -1;
        for (let i = currentBlockIndex - 1; i >= 0; i--) {
          if (sortedBlocksArray[i].type === "text") {
            prevTextBlockIndex = i;
            break;
          }
        }

        // If there's a previous text block, merge with it
        if (prevTextBlockIndex >= 0) {
          e.preventDefault(); // Prevent default backspace behavior

          const prevBlock = sortedBlocksArray[prevTextBlockIndex];
          const newCursorPosition = prevBlock.content.length;

          // Create new blocks array with the merged content
          const updatedBlocks = value
            .map((block) => {
              if (block.id === prevBlock.id) {
                // Merge the content of the current block into the previous block
                return {
                  ...block,
                  content: block.content + currentBlock.content,
                };
              }
              return block;
            })
            .filter((block) => block.id !== currentBlock.id); // Remove the current block

          // Update the state
          onChange(updatedBlocks);

          // After the state updates, focus on the previous block and set cursor position
          setTimeout(() => {
            const prevTextArea = textareaRefs.current[prevBlock.id];
            if (prevTextArea) {
              prevTextArea.focus();
              prevTextArea.selectionStart = newCursorPosition;
              prevTextArea.selectionEnd = newCursorPosition;
            }
          }, 0);
        }
      }
    }

    // Handle arrow key navigation between blocks
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      const textArea = e.currentTarget;
      const sortedBlocksArray = sortedBlocks;
      const currentBlockIndex = sortedBlocksArray.findIndex((block) => block.id === blockId);

      // Handle Up Arrow - Move to previous text block
      if (e.key === "ArrowUp" && textArea.selectionStart === 0) {
        // Find the previous text block
        let prevTextBlockIndex = -1;
        for (let i = currentBlockIndex - 1; i >= 0; i--) {
          if (sortedBlocksArray[i].type === "text") {
            prevTextBlockIndex = i;
            break;
          }
        }

        if (prevTextBlockIndex >= 0) {
          e.preventDefault();
          const prevBlock = sortedBlocksArray[prevTextBlockIndex];
          const prevTextArea = textareaRefs.current[prevBlock.id];

          if (prevTextArea) {
            prevTextArea.focus();
            // Move cursor to end of previous block
            prevTextArea.selectionStart = prevBlock.content.length;
            prevTextArea.selectionEnd = prevBlock.content.length;
          }
        }
      }

      // Handle Down Arrow - Move to next text block
      if (e.key === "ArrowDown" && textArea.selectionStart === textArea.value.length) {
        // Find the next text block
        let nextTextBlockIndex = -1;
        for (let i = currentBlockIndex + 1; i < sortedBlocksArray.length; i++) {
          if (sortedBlocksArray[i].type === "text") {
            nextTextBlockIndex = i;
            break;
          }
        }

        if (nextTextBlockIndex >= 0) {
          e.preventDefault();
          const nextBlock = sortedBlocksArray[nextTextBlockIndex];
          const nextTextArea = textareaRefs.current[nextBlock.id];

          if (nextTextArea) {
            nextTextArea.focus();
            // Move cursor to beginning of next block
            nextTextArea.selectionStart = 0;
            nextTextArea.selectionEnd = 0;
          }
        }
      }

      // Handle Left Arrow at beginning - Move to previous text block
      if (e.key === "ArrowLeft" && textArea.selectionStart === 0) {
        // Find the previous text block
        let prevTextBlockIndex = -1;
        for (let i = currentBlockIndex - 1; i >= 0; i--) {
          if (sortedBlocksArray[i].type === "text") {
            prevTextBlockIndex = i;
            break;
          }
        }

        if (prevTextBlockIndex >= 0) {
          e.preventDefault();
          const prevBlock = sortedBlocksArray[prevTextBlockIndex];
          const prevTextArea = textareaRefs.current[prevBlock.id];

          if (prevTextArea) {
            prevTextArea.focus();
            // Move cursor to end of previous block
            prevTextArea.selectionStart = prevBlock.content.length;
            prevTextArea.selectionEnd = prevBlock.content.length;
          }
        }
      }

      // Handle Right Arrow at end - Move to next text block
      if (e.key === "ArrowRight" && textArea.selectionStart === textArea.value.length) {
        // Find the next text block
        let nextTextBlockIndex = -1;
        for (let i = currentBlockIndex + 1; i < sortedBlocksArray.length; i++) {
          if (sortedBlocksArray[i].type === "text") {
            nextTextBlockIndex = i;
            break;
          }
        }

        if (nextTextBlockIndex >= 0) {
          e.preventDefault();
          const nextBlock = sortedBlocksArray[nextTextBlockIndex];
          const nextTextArea = textareaRefs.current[nextBlock.id];

          if (nextTextArea) {
            nextTextArea.focus();
            // Move cursor to beginning of next block
            nextTextArea.selectionStart = 0;
            nextTextArea.selectionEnd = 0;
          }
        }
      }
    }
  };

  // Handle file upload button click
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  // Re-order blocks to ensure proper sorting
  const reorderBlocks = (blocks: ContentBlock[]) => {
    return blocks
      .sort((a, b) => a.position - b.position)
      .map((block, index) => ({
        ...block,
        position: index,
      }));
  };

  // Process files (from any source: paste, drop, or file input)
  const processFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    // Process in sequence to maintain order
    const processNextFile = (index: number, updatedBlocks: ContentBlock[]) => {
      if (index >= files.length) {
        // All files processed, update state with reordered blocks
        onChange(reorderBlocks(updatedBlocks));
        return;
      }

      const file = files[index];
      if (!file.type.startsWith("image/")) {
        // Skip non-image files
        processNextFile(index + 1, updatedBlocks);
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        if (typeof e.target?.result === "string") {
          // If there's an active text block with cursor position
          if (activeTextBlockId && cursorPosition !== null) {
            const activeBlock = updatedBlocks.find((b) => b.id === activeTextBlockId);
            if (activeBlock && activeBlock.type === "text") {
              // Split the text at cursor position
              const textBefore = activeBlock.content.substring(0, cursorPosition);
              const textAfter = activeBlock.content.substring(cursorPosition);

              // Create image block to insert at cursor position
              const imageBlock: ContentBlock = {
                id: generateId(),
                type: "image",
                content: e.target.result,
                position: activeBlock.position + 0.5,
              };

              // Create new text block for content after cursor
              const afterTextBlock: ContentBlock = {
                id: generateId(),
                type: "text",
                content: textAfter,
                position: activeBlock.position + 0.75,
              };

              // Update the active block with only text before cursor
              const newBlocks = updatedBlocks.map((block) => {
                if (block.id === activeTextBlockId) {
                  return { ...block, content: textBefore };
                }
                return block;
              });

              // Add the image block and text-after block
              updatedBlocks = [...newBlocks, imageBlock];

              // Only add the after-text block if it has content
              if (textAfter.trim()) {
                updatedBlocks.push(afterTextBlock);
              }
            }
          } else {
            // No active text block, just append to the end
            const imageBlock: ContentBlock = {
              id: generateId(),
              type: "image",
              content: e.target.result,
              position: getNextPosition(),
            };
            updatedBlocks.push(imageBlock);
          }

          // Process the next file
          processNextFile(index + 1, updatedBlocks);
        }
      };
      reader.readAsDataURL(file);
    };

    // Start processing files
    processNextFile(0, [...value]);
  };

  // Handle file selection from file input
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
    // Reset the input so the same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Handle paste events
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) return;

      // Handle image paste
      if (e.clipboardData?.files?.length) {
        e.preventDefault();
        processFiles(e.clipboardData.files);
      }
    };

    document.addEventListener("paste", handlePaste);
    return () => {
      document.removeEventListener("paste", handlePaste);
    };
  }, [value, activeTextBlockId, cursorPosition]);

  // Handle drag events
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  };

  // Handle block removal
  const removeBlock = (id: string) => {
    onChange(value.filter((block) => block.id !== id));
  };

  // Create an empty text block if there are no blocks
  useEffect(() => {
    if (value.length === 0) {
      onChange([
        {
          id: generateId(),
          type: "text",
          content: "",
          position: 0,
        },
      ]);
    }
  }, [value.length, onChange]);

  // Auto-focus the last text block when it's added
  useEffect(() => {
    if (sortedBlocks.length > 0) {
      const lastTextBlock = [...sortedBlocks].reverse().find((block) => block.type === "text");
      if (lastTextBlock && !value.some((b) => b.id !== lastTextBlock.id && b.type === "text")) {
        const textarea = textareaRefs.current[lastTextBlock.id];
        if (textarea) {
          textarea.focus();
          textarea.selectionStart = textarea.value.length;
          textarea.selectionEnd = textarea.value.length;
        }
      }
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative ${bare ? "rounded-xl" : "rounded-2xl border bg-blackLight transition-colors"} ${isDragging ? (bare ? "ring-2 ring-primary" : "border-primary") : bare ? "" : "border-transparent focus-within:border-primary/60"} ${className}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div className={`overflow-y-auto text-white ${bare ? "pb-2 pt-1.5" : "px-4 pb-1 pt-3"}`} style={{ maxHeight }}>
        {sortedBlocks.map((block, index) => (
          <div key={block.id} className="mb-2">
            {block.type === "text" ? (
              <textarea
                ref={(el) => {
                  textareaRefs.current[block.id] = el;
                }}
                value={block.content}
                onChange={(e) => handleTextChange(block.id, e.target.value)}
                onFocus={(e) => handleTextFocus(block.id, e.target)}
                onSelect={(e) => handleSelectionChange(block.id, e.target as HTMLTextAreaElement)}
                onKeyDown={(e) => handleKeyDown(e, block.id, index)}
                placeholder={index === 0 ? placeholder : ""}
                className="w-full resize-none border-none bg-transparent text-[15px] leading-6 text-white placeholder:text-white/40 focus:outline-none"
                rows={1}
                style={{
                  height: "auto",
                  minHeight: "1.5rem",
                }}
                onInput={(e) => {
                  // Auto-resize textarea
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = "auto";
                  target.style.height = `${target.scrollHeight}px`;
                }}
                disabled={disabled}
              />
            ) : (
              <div className="group relative my-2">
                <Image src={block.content} alt="Uploaded content" width={500} height={300} className="max-w-full rounded-xl object-contain" />
                <button
                  onClick={() => removeBlock(block.id)}
                  className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur transition-colors hover:bg-black"
                  type="button"
                  aria-label="Remove picture"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className={`flex flex-wrap items-center gap-2 ${bare ? "-ml-2" : "px-2 pb-2"}`}>
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileSelect} multiple disabled={disabled} />
        <button
          type="button"
          onClick={handleUploadClick}
          disabled={disabled}
          className="ds-icon-btn ds-icon-btn-sm"
          title="Add pictures (you can also paste or drop them)"
          aria-label="Add pictures"
        >
          <ImagePlus size={18} strokeWidth={1.75} />
        </button>
        {footer && <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2">{footer}</div>}
      </div>

      {isDragging && (
        <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-blackLight/90">
          <div className="text-sm font-semibold text-white">Drop the picture here</div>
        </div>
      )}
    </div>
  );
}
