"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Modal, ModalContent, useDisclosure, Button, Avatar, Tooltip, Badge } from "@heroui/react";
import { useKanbanStore } from "@/lib/store/zustand/kanban";
import { PlusIcon } from "@heroicons/react/24/outline";
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import CreateKanbanSection from "@/app/(main)/project/[projectname]/[tabname]/channelTypes/kanban/CreateKanbanColumn";
import CreateKanbanTask from "@/app/(main)/project/[projectname]/[tabname]/channelTypes/kanban/CreateKanbanTask";
import ViewKanbanTask from "@/app/(main)/project/[projectname]/[tabname]/channelTypes/kanban/ViewKanbanTask";

interface KanbanTaskProps {
  id: string;
  title: string;
  description: string;
  tags: { id: string; name: string; color: string }[];
  assignees: { id: string; name: string; avatar: string }[];
  dueDate?: string;
  onClick?: () => void;
  images?: string[];
}

const KanbanTask = ({ id, title, description, tags, assignees, dueDate, onClick, images }: KanbanTaskProps) => {
  return (
    <div
      className="mb-3 cursor-pointer rounded-lg border border-blackLighter bg-[#151515] p-5 transition-colors hover:bg-blackLight"
      onClick={onClick}
    >
      <div className="flex flex-col gap-2">
        <h3 className="truncate font-semibold text-white">{title}</h3>

        {description && <p className="line-clamp-3 text-sm font-medium text-white/75">{description}</p>}

        {tags.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <Badge key={tag.id} className="rounded px-2 py-0.5 text-xs font-medium" style={{ backgroundColor: tag.color, color: "#fff" }}>
                {tag.name}
              </Badge>
            ))}
          </div>
        )}

        {images && images.length > 0 && (
          <div className="mt-2 grid grid-cols-2 gap-1">
            {images.slice(0, 4).map((image, index) => (
              <div key={index} className="relative h-14 overflow-hidden rounded">
                <Image src={image} alt="Task attachment" fill className="object-cover" />
                {index === 3 && images.length > 4 && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <span className="font-medium text-white">+{images.length - 4}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-2 flex items-center justify-between">
          {assignees.length > 0 && (
            <div className="flex -space-x-2">
              {assignees.slice(0, 3).map((assignee) => (
                <Tooltip key={assignee.id} content={assignee.name}>
                  <Avatar
                    src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${assignee.avatar}`}
                    alt={assignee.name}
                    className="h-6 w-6 border-2 border-[#1a1a1a]"
                  />
                </Tooltip>
              ))}
              {assignees.length > 3 && (
                <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#1a1a1a] bg-gray-700 text-xs text-white">
                  +{assignees.length - 3}
                </div>
              )}
            </div>
          )}

          {dueDate && <span className="text-xs text-gray-400">{new Date(dueDate).toLocaleDateString()}</span>}
        </div>
      </div>
    </div>
  );
};

interface KanbanColumnProps {
  id: string;
  title: string;
  tasks: any[];
  onAddTask: () => void;
  onTaskClick: (taskId: string) => void;
}

const KanbanColumn = ({ id, title, tasks, onAddTask, onTaskClick }: KanbanColumnProps) => {
  return (
    <div className="flex h-full w-72 flex-shrink-0 flex-col rounded-lg p-3">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-medium text-white">{title}</h2>
        <span className="text-sm text-white/50">{tasks.length}</span>
      </div>

      {/* Add task button moved to top, under the title */}
      <Button
        className="mb-3 w-full justify-center rounded-lg border border-blackLighter bg-[#151515] p-5 text-sm font-bold hover:bg-blackLight"
        onPress={onAddTask}
        startContent={<PlusIcon className="h-4 w-4" />}
        size="sm"
      >
        Add Task
      </Button>

      <div className="flex-1 overflow-y-auto">
        {tasks.map((task) => (
          <KanbanTask
            key={task.id}
            id={task.id}
            title={task.title}
            description={task.description}
            tags={task.tags || []}
            assignees={task.assignees || []}
            dueDate={task.dueDate}
            onClick={() => onTaskClick(task.id)}
            images={task.images}
          />
        ))}
      </div>
    </div>
  );
};

export default function KanbanClient({ channelID }: { channelID: string }) {
  const [activeTask, setActiveTask] = useState<string | null>(null);
  const [selectedColumnId, setSelectedColumnId] = useState<string | null>(null);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const { isOpen: isColumnModalOpen, onOpen: onColumnModalOpen, onClose: onColumnModalClose, onOpenChange: onColumnModalChange } = useDisclosure();

  const { isOpen: isTaskModalOpen, onOpen: onTaskModalOpen, onClose: onTaskModalClose, onOpenChange: onTaskModalChange } = useDisclosure();

  const {
    isOpen: isViewTaskModalOpen,
    onOpen: onViewTaskModalOpen,
    onClose: onViewTaskModalClose,
    onOpenChange: onViewTaskModalChange,
  } = useDisclosure();

  const { boards, currentBoardId, getColumnTasks } = useKanbanStore();

  const currentBoard = currentBoardId ? boards[currentBoardId] : null;
  const columnsList = currentBoard?.columns || [];

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveTask(active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      // Handle task movement between columns
      // This would call the moveTask function from the store
    }

    setActiveTask(null);
  };

  const handleTaskClick = (taskId: string) => {
    // Open task detail modal
    setSelectedTaskId(taskId);
    onViewTaskModalOpen();
  };

  const handleAddColumn = () => {
    onColumnModalOpen();
  };

  const handleAddTask = (columnId: string) => {
    setSelectedColumnId(columnId);
    onTaskModalOpen();
  };

  return (
    <>
      <div className="scrollbar-thin flex h-[calc(100vh-3rem)] w-full flex-col overflow-y-auto bg-black text-white">
        <div className="flex items-center justify-between border-b border-blackLighter p-4">
          {/* <h1 className="text-xl font-semibold">Front-end</h1> */}
          <div className="flex items-center space-x-2">
            <div className="flex -space-x-2">
              <Tooltip content="Shiny0907 (UI/UX Designer)">
                <Avatar src="https://i.pravatar.cc/150?u=shiny0907" alt="Shiny0907" className="h-8 w-8 border-2 border-[#121212]" />
              </Tooltip>
              <Tooltip content="Donvall (Fullstack Developer)">
                <Avatar src="https://i.pravatar.cc/150?u=donvall" alt="Donvall" className="h-8 w-8 border-2 border-[#121212]" />
              </Tooltip>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-x-auto overflow-y-auto p-4">
          <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            <div className="flex h-full space-x-4">
              {columnsList.length > 0 ? (
                <>
                  {columnsList.map((column) => (
                    <KanbanColumn
                      key={column.id}
                      id={column.id}
                      title={column.title}
                      tasks={column.tasks}
                      onAddTask={() => handleAddTask(column.id)}
                      onTaskClick={handleTaskClick}
                    />
                  ))}
                </>
              ) : (
                <div className="flex h-64 w-full items-center justify-center">
                  <div className="text-center">
                    <p className="mb-4 text-gray-400">No columns yet. Create your first column to get started.</p>
                    <Button
                      className="bg-[#1e1e1e] text-white hover:bg-[#252525]"
                      onPress={handleAddColumn}
                      startContent={<PlusIcon className="h-5 w-5" />}
                    >
                      Add Column
                    </Button>
                  </div>
                </div>
              )}

              {columnsList.length > 0 && (
                <Button
                  className="h-12 w-72 flex-shrink-0 justify-center rounded-lg bg-[#1e1e1e] hover:bg-[#252525]"
                  onPress={handleAddColumn}
                  startContent={<PlusIcon className="h-5 w-5" />}
                >
                  Add Column
                </Button>
              )}
            </div>

            <DragOverlay>{activeTask ? <div className="opacity-80">{/* Render the active task here */}</div> : null}</DragOverlay>
          </DndContext>
        </div>
      </div>

      {/* Column Creation Modal */}
      <Modal isOpen={isColumnModalOpen} onOpenChange={onColumnModalChange} backdrop="opaque" size="xs" hideCloseButton scrollBehavior="inside">
        <ModalContent>{(onClose) => <CreateKanbanSection channelID={+channelID} onClose={onClose} />}</ModalContent>
      </Modal>

      {/* Task Creation Modal */}
      <Modal
        isOpen={isTaskModalOpen}
        onOpenChange={onTaskModalChange}
        backdrop="opaque"
        size="4xl"
        hideCloseButton
        scrollBehavior="inside"
        classNames={{
          wrapper: "overflow-hidden h-full ",
          body: "p-0 bg-red-500",
          // footer: "border-t border-blackLighter",
          backdrop: "bg-black/50",
        }}
      >
        <ModalContent>{(onClose) => selectedColumnId && <CreateKanbanTask columnId={selectedColumnId} onClose={onClose} />}</ModalContent>
      </Modal>

      {/* Task View Modal */}
      <Modal
        isOpen={isViewTaskModalOpen}
        onOpenChange={onViewTaskModalChange}
        backdrop="opaque"
        size="4xl"
        hideCloseButton
        scrollBehavior="inside"
        classNames={{
          wrapper: "overflow-hidden",
          body: "p-0",
          backdrop: "bg-black/50",
        }}
      >
        <ModalContent>{(onClose) => selectedTaskId && <ViewKanbanTask taskId={selectedTaskId} onClose={onClose} />}</ModalContent>
      </Modal>
    </>
  );
}
