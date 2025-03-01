"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import * as FiIcons from "react-icons/fi";
import { IoClose } from "react-icons/io5";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
import { SortableContext, useSortable, arrayMove, rectSortingStrategy } from "@dnd-kit/sortable";

interface Tool {
  id: string;
  name: string;
  description: string;
  iconName: keyof typeof FiIcons;
}

const defaultTools: Tool[] = [
  {
    id: "quickfind-collaborators",
    name: "Quick Find",
    description: "Quicky find collaborators to join your projects.",
    iconName: "FiSearch",
  },
  // {
  //   id: "database",
  //   name: "Database",
  //   description: "Manage and query databases",
  //   iconName: "FiDatabase",
  // },
  // {
  //   id: "layers",
  //   name: "Layers",
  //   description: "Manage application layers and components",
  //   iconName: "FiLayers",
  // },
  // {
  //   id: "code",
  //   name: "Code Editor",
  //   description: "Write and edit code",
  //   iconName: "FiCode",
  // },
  // {
  //   id: "cloud",
  //   name: "Cloud",
  //   description: "Manage cloud resources and services",
  //   iconName: "FiCloud",
  // },
  // {
  //   id: "packages",
  //   name: "Packages",
  //   description: "Manage project dependencies",
  //   iconName: "FiBox",
  // },
  // {
  //   id: "system",
  //   name: "System",
  //   description: "Monitor system resources",
  //   iconName: "FiCpu",
  // },
  // {
  //   id: "settings",
  //   name: "Settings",
  //   description: "Configure system preferences and options",
  //   iconName: "FiSettings",
  // },
];

function SortableItem({ tool, onToolClick }: { tool: Tool; onToolClick: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: tool.id });

  const style = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : "",
    transition: transition || undefined,
    zIndex: isDragging ? 1 : 0,
    opacity: isDragging ? 0.8 : 1,
  };

  const Icon = FiIcons[tool.iconName];
  const words = tool.description.split(" ");
  const isTruncated = words.length > 5;
  const truncatedDescription = isTruncated ? words.slice(0, 5).join(" ") + "..." : tool.description;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={(e) => {
        if (!isDragging) {
          e.preventDefault();
          onToolClick(tool.id);
        }
      }}
      className="group h-32 w-32 shrink-0 cursor-grab rounded-xl border border-[#3d3d3d] bg-[#2b2b2b] p-3 shadow-sm transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/20 active:cursor-grabbing"
    >
      <div className="flex h-full flex-col items-center justify-between text-center">
        <div className="rounded-full bg-[#3d3d3d] p-2 transition-all duration-300 ease-in-out group-hover:bg-blue-500/20 group-hover:ring-2 group-hover:ring-blue-500">
          {Icon && (
            <Icon className="h-5 w-5 text-white transition-transform duration-300 ease-in-out group-hover:scale-110 group-hover:text-blue-400" />
          )}
        </div>
        <div className="space-y-0.5">
          <h3 className="text-sm font-medium text-white transition-colors duration-300 ease-in-out group-hover:text-blue-400">{tool.name}</h3>
          <div className="group/tooltip relative">
            <p className="text-xs text-gray-400 transition-colors duration-300 ease-in-out group-hover:text-blue-300/70">{truncatedDescription}</p>
            {isTruncated && (
              <div className="invisible absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-xs text-white opacity-0 transition-all duration-200 group-hover/tooltip:visible group-hover/tooltip:opacity-100">
                {tool.description}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ToolsGrid({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [tools, setTools] = useState<Tool[]>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("toolsOrder");
      if (saved) {
        try {
          const savedTools = JSON.parse(saved);
          // Ensure all default tools are present
          const missingTools = defaultTools.filter((defaultTool) => !savedTools.find((savedTool: Tool) => savedTool.id === defaultTool.id));
          return [...savedTools, ...missingTools];
        } catch {
          return defaultTools;
        }
      }
    }
    return defaultTools;
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor),
  );

  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscKey);
    return () => window.removeEventListener("keydown", handleEscKey);
  }, [onClose]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setTools((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        const newTools = arrayMove(items, oldIndex, newIndex);
        localStorage.setItem("toolsOrder", JSON.stringify(newTools));
        return newTools;
      });
    }
  };

  const handleToolClick = (toolId: string) => {
    console.log(`Selected tool: ${toolId}`);
    if (toolId === "quickfind-collaborators") {
      router.push(`/projects/quickfind`);
    }
    // router.push(`/tools`); // Redirect to the tools page, change this later to /tools/[toolId]
    onClose();
  };

  return (
    <div className="scrollbar-thin relative rounded-xl bg-blackLight p-6">
      <button
        onClick={onClose}
        className="absolute right-4 top-4 rounded-full bg-[#3d3d3d] p-1.5 text-gray-400 transition-all duration-300 hover:bg-red-500/20 hover:text-red-400 hover:ring-2 hover:ring-red-500"
      >
        <IoClose className="h-5 w-5" />
      </button>

      <div className="mb-6 flex items-center justify-between border-b border-[#3d3d3d] pb-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Tools + Navigation</h2>
          <p className="mt-1 text-sm text-gray-400">Access your tools and navigate through the application</p>
        </div>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-6">
          <SortableContext items={tools} strategy={rectSortingStrategy}>
            {tools.map((tool) => (
              <SortableItem key={tool.id} tool={tool} onToolClick={handleToolClick} />
            ))}
          </SortableContext>
        </div>
      </DndContext>
    </div>
  );
}
