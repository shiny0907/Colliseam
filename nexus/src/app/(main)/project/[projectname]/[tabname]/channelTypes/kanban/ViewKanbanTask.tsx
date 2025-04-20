"use client";

import { useState, useEffect } from "react";
import { Button, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Avatar, Badge, Checkbox, Select, SelectItem } from "@heroui/react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { useKanbanStore } from "@/lib/store/zustand/kanban";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { useParams } from "next/navigation";
import { updateKanbanTaskDirect } from "@/lib/api/kanban-direct";
import Image from "next/image";
import { Calendar, Divide } from "lucide-react";

interface ViewKanbanTaskProps {
  taskId: string;
  onClose: () => void;
}

export default function ViewKanbanTask({ taskId, onClose }: ViewKanbanTaskProps) {
  const [loading, setLoading] = useState(false);
  const [taskDetails, setTaskDetails] = useState<any>(null);
  const [status, setStatus] = useState<string>("in-progress");
  const [projectMembers, setProjectMembers] = useState<{ id: string; username: string; avatar_url: string }[]>([]);
  const [subtasks, setSubtasks] = useState<{ id: string; text: string; completed: boolean }[]>([]);

  const { boards, currentBoardId, updateTask, getTaskById } = useKanbanStore();
  const supabase = createClientComponentClient();
  const params = useParams();
  const projectName = params.projectname as string;

  useEffect(() => {
    fetchProjectMembers();
    loadTaskDetails();
  }, [taskId]);

  const loadTaskDetails = () => {
    const task = getTaskById(taskId);
    console.log("Retrieved task details:", task, "from task ID:", taskId);
    if (task) {
      setTaskDetails(task);
      setStatus(task.status || "in-progress");
      // Initialize subtasks from task if available
      if (task.checklist && Array.isArray(task.checklist)) {
        setSubtasks(task.checklist);
      }
    } else {
      console.error("Task not found in the store with ID:", taskId);
    }
  };

  const fetchProjectMembers = async () => {
    try {
      const { data: project, error: projectError } = await supabase.from("projects").select("id").eq("name", projectName).single();

      if (projectError) throw projectError;

      const { data: members, error: membersError } = await supabase
        .from("project_members")
        .select("user_id, profiles!project_members_user_id_fkey(id, username, avatar_url)")
        .eq("project_id", project.id);

      if (membersError) throw membersError;

      const formattedMembers = members.map((member) => ({
        id: member.user_id, // @ts-expect-error
        username: member.profiles.username, // @ts-expect-error
        avatar_url: member.profiles.avatar_url || "https://i.pravatar.cc/150?img=1", // Fallback avatar
      }));

      setProjectMembers(formattedMembers);
    } catch (error) {
      console.error("Error fetching project members:", error);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    setStatus(newStatus);
    try {
      setLoading(true);
      if (!taskDetails) {
        console.error("Task details are missing");
        setLoading(false);
        return;
      }
      const columnId = taskDetails.column_id?.toString();
      console.log("Updating task with data:", {
        taskId,
        status: newStatus,
        columnId,
        boardId: currentBoardId,
        fullTaskDetails: taskDetails,
      });

      // Check if the taskId is a UUID or an integer
      const isUUID = typeof taskId === "string" && taskId.includes("-");

      if (isUUID) {
        console.log("Task ID is a UUID from Zustand store, not a database ID.");
        console.log("Skipping database update - task is not yet saved to database");

        // Only update in the Zustand store
        updateTask(currentBoardId || "", columnId, taskId, { status: newStatus });
        setLoading(false);
        return;
      }

      if (!taskId) {
        console.error("Missing task ID");
        setLoading(false);
        return;
      }

      // Try to find the actual database ID for this task
      const supabase = createClientComponentClient();
      try {
        console.log("Fetching task from database with ID:", taskId);

        // Don't use .single() as it will throw an error if the task doesn't exist
        const { data: existingTasks, error: fetchError } = await supabase.from("kanban_task").select("*").eq("id", Number(taskId));

        if (fetchError) {
          console.error("Error fetching task from database:", fetchError);
          // Just update the Zustand store if there was a database error
          updateTask(currentBoardId || "", columnId, taskId, { status: newStatus });
          setLoading(false);
          return;
        }

        // Check if we found the task
        if (!existingTasks || existingTasks.length === 0) {
          console.log("Task not found in database with ID:", taskId);
          // Just update the Zustand store if the task isn't in the database yet
          updateTask(currentBoardId || "", columnId, taskId, { status: newStatus });
          setLoading(false);
          return;
        }

        const existingTask = existingTasks[0];
        console.log("Found existing task in database:", existingTask);

        console.log("Status to update:", newStatus);
        // Update in database with confirmed database ID
        await updateKanbanTaskDirect({
          taskId: existingTask.id.toString(),
          task: {
            ...taskDetails,
            status: newStatus,
          },
          columnId: String(columnId),
          boardId: String(currentBoardId),
        });
      } catch (error) {
        console.error("Error updating task status:", error);
        setLoading(false);
      }
      setLoading(false);
    } catch (error) {
      console.error("Error updating task status:", error);
      setLoading(false);
    }
  };

  const handleSubtaskToggle = (subtaskId: string, completed: boolean) => {
    const updatedSubtasks = subtasks.map((subtask) => (subtask.id === subtaskId ? { ...subtask, completed } : subtask));
    setSubtasks(updatedSubtasks);

    // Update task in store
    if (taskDetails) {
      updateTask(currentBoardId || "", taskDetails.column_id, taskId, { checklist: updatedSubtasks });
    }
  };

  if (!taskDetails) {
    return <div className="p-8 text-center">Loading task details...</div>;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "todo":
        return "bg-gray-500";
      case "in-progress":
        return "bg-yellow-500";
      case "done":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-600";
      case "medium":
        return "bg-[#FFFB00]/10";
      case "low":
        return "bg-blue-600";
      default:
        return "bg-gray-600";
    }
  };

  const getPriorityTextColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-500";
      case "medium":
        return "text-[#FFFB00]";
      case "low":
        return "text-white";
      default:
        return "text-white";
    }
  };

  return (
    <div className="no-scrollbar h-screen w-full overflow-x-hidden rounded-2xl border border-blackLighter text-white">
      {/* Header */}
      <div className="grid h-full grid-cols-6 grid-rows-none bg-black">
        <div className="col-span-4 p-6">
          <div className="scrollbar-thin flex flex-col overflow-y-auto">
            {/* Left column - Task details */}
            <div className="mb-8 flex items-center">
              <h1 className="text-3xl font-semibold">{taskDetails.title}</h1>
            </div>
            <div className="">
              {/* Description */}
              {taskDetails.description && (
                <div className="mb-6">
                  <p className="whitespace-pre-wrap text-sm text-gray-300">{taskDetails.description}</p>
                </div>
              )}

              {/* Image attachments */}
              {taskDetails.images && taskDetails.images.length > 0 && (
                <div className="mb-6 grid grid-cols-2 gap-3">
                  {taskDetails.images.map((image: string, index: number) => (
                    <div key={index} className="relative h-36 overflow-hidden rounded-lg">
                      <Image src={image} alt={`Attachment ${index + 1}`} fill className="object-cover" />
                    </div>
                  ))}
                </div>
              )}

              {/* Subtasks */}
              <div className="mb-6">
                <h3 className="mb-3 text-sm font-medium text-gray-400">Sub tasks</h3>
                <div className="space-y-2">
                  {subtasks.length > 0 ? (
                    subtasks.map((subtask) => (
                      <div key={subtask.id} className="flex items-start gap-2">
                        <Checkbox
                          isSelected={subtask.completed}
                          onValueChange={(isSelected) => handleSubtaskToggle(subtask.id, isSelected)}
                          className="mt-0.5"
                        />
                        <p className={`text-sm ${subtask.completed ? "text-gray-500 line-through" : "text-white"}`}>{subtask.text}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-gray-500">No subtasks</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right column - Task metadata */}
        </div>
        <div className="col-span-2 flex h-full flex-col border-l border-blackLighter p-6">
          {/* Status */}
          <div className="flex-grow">
            <div className="mb-6 flex items-center justify-between">
              <label className="mb-1 block text-sm font-medium text-white/50">Status</label>

              {/* <h3 className="mb-2 text-xs font-medium uppercase text-gray-400">Status</h3> */}
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={`flex h-8 w-32 items-center justify-center rounded-lg border border-blackLighter bg-black p-0 text-xs font-bold ${status === "in-progress" ? "bg-[#FFFB00]/10 text-[#FFFB00]" : status === "done" ? "bg-[#00FF00]/50 text-[#00FF00]" : ""}`}
                classNames={{
                  listbox: "bg-black border border-blackLighter rounded-lg",
                  popoverContent: "bg-black",
                }}
              >
                <SelectItem
                  key="in-progress"
                  className="flex h-8 w-28 items-center justify-center rounded-lg bg-[#FFFB00]/10 text-xs font-bold text-[#FFFB00]"
                >
                  In progress
                </SelectItem>
                <SelectItem
                  key="done"
                  className="flex h-8 w-28 items-center justify-center rounded-lg bg-[#00FF00]/50 text-xs font-bold text-[#00FF00]"
                >
                  Done
                </SelectItem>
              </Select>
            </div>

            {/* Priority */}
            {taskDetails.priority && (
              <div className="mb-6 flex items-center justify-between">
                <label className="mb-1 block text-sm font-medium text-white/50">Priority</label>
                {/* <div className="flex items-center"> */}
                <div
                  className={`flex h-8 w-32 items-center justify-center rounded-lg px-3 py-1 text-xs font-medium ${getPriorityColor(taskDetails.priority)}`}
                >
                  <p className={`text-xs font-bold ${getPriorityTextColor(taskDetails.priority)}`}>
                    {taskDetails.priority.charAt(0).toUpperCase() + taskDetails.priority.slice(1)}
                  </p>
                </div>
                {/* </div> */}
              </div>
            )}

            {/* Assignees */}
            {taskDetails.assignees && taskDetails.assignees.length > 0 && (
              <div className="mb-6">
                <h3 className="mb-2 text-xs font-medium uppercase text-gray-400">Assignee</h3>
                <div className="space-y-2">
                  {taskDetails.assignees.map((assignee: any) => (
                    <div key={assignee.id} className="flex items-center gap-2">
                      <Avatar
                        src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${assignee.avatar}`}
                        size="sm"
                        className="h-6 w-6"
                      />
                      <span className="text-sm text-white">{assignee.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tags */}
            {taskDetails.tags && taskDetails.tags.length > 0 && (
              <div className="mb-6">
                <h3 className="mb-2 text-xs font-medium uppercase text-gray-400">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {taskDetails.tags.map((tag: any) => (
                    <Badge key={tag.id} className="rounded-md px-2 py-1 text-xs font-medium text-white" style={{ backgroundColor: tag.color }}>
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Due Date */}
            {(taskDetails.due_date || taskDetails.dueDate) && (
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-medium text-gray-400">Due Date</h3>
                <div className="flex items-center rounded-lg border border-blackLighter p-1 text-sm text-white">
                  <Calendar className="mr-2 h-4 w-4 text-gray-400" />
                  {new Date(taskDetails.due_date || taskDetails.dueDate).toLocaleDateString()}{" "}
                  {new Date(taskDetails.due_date || taskDetails.dueDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
            )}

            {/* Created Date */}
            {/* {taskDetails.createdAt && (
              <div className="mb-6">
                <h3 className="mb-2 text-xs font-medium uppercase text-gray-400">Created</h3>
                <div className="text-sm text-gray-400">{new Date(taskDetails.createdAt).toLocaleDateString()}</div>
              </div>
            )} */}
          </div>
          <div className="ml-auto mt-auto flex space-x-4 text-sm">
            <Button onPress={onClose} className="w-max rounded-full bg-blackLight px-4 py-2 font-medium text-white hover:bg-blackLighter">
              Cancel
            </Button>
            <Button
              onPress={() => {
                handleStatusChange("done");
                onClose();
              }}
              className="w-max rounded-full bg-primary px-4 py-2 font-medium text-white hover:bg-primaryHover"
            >
              Mark as done
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
