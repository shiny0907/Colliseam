"use client";

import { useState, useRef, ChangeEvent, useEffect } from "react";
import Image from "next/image";
import {
  Button,
  Input,
  Textarea,
  Select,
  SelectItem,
  Checkbox,
  Avatar,
  Badge,
  Divider,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from "@heroui/react";
import { XMarkIcon, PlusIcon, PaperClipIcon, PhotoIcon, TrashIcon, CodeBracketIcon, ListBulletIcon } from "@heroicons/react/24/outline";
import { useKanbanStore } from "@/lib/store/zustand/kanban";
import { cn } from "@/lib/utils";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { useParams } from "next/navigation";

interface CreateKanbanTaskProps {
  columnId: string;
  onClose: () => void;
}

export default function CreateKanbanTask({ columnId, onClose }: CreateKanbanTaskProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("in-progress");
  const [priority, setPriority] = useState("medium");
  const [selectedAssignee, setSelectedAssignee] = useState<string | null>(null);
  const [dueDate, setDueDate] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [subtasks, setSubtasks] = useState<{ id: string; text: string; completed: boolean }[]>([]);
  const [projectMembers, setProjectMembers] = useState<{ id: string; username: string; avatar_url: string }[]>([]);

  const { boards, currentBoardId, addTask } = useKanbanStore();
  const supabase = createClientComponentClient();
  const params = useParams();
  const projectName = params.projectname as string;

  useEffect(() => {
    fetchProjectMembers();
  }, []);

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

  const handleAddSubtask = () => {
    setSubtasks([...subtasks, { id: Date.now().toString(), text: "", completed: false }]);
  };

  const handleUpdateSubtask = (id: string, text: string) => {
    setSubtasks(subtasks.map((subtask) => (subtask.id === id ? { ...subtask, text } : subtask)));
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter((subtask) => subtask.id !== id));
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // In a real app, you would upload these files to a server
    // For demo purposes, we'll just use placeholder images
    const newImages = Array.from(files).map((_, index) => `https://placehold.co/400x300/${Math.floor(Math.random() * 16777215).toString(16)}/ffffff`);

    setImages([...images, ...newImages]);
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!currentBoardId || !title) return;

    // Create the task
    addTask(currentBoardId, columnId, {
      title,
      description,
      assignees: projectMembers
        .filter((user) => user.id === selectedAssignee)
        .map((user) => ({
          id: user.id,
          name: user.username,
          avatar: user.avatar_url,
          role: "Member",
        })),
      tags: [], // Add empty tags array to satisfy the type requirement
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      images,
      checklist: subtasks,
    });

    onClose();
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="no-scrollbar h-full w-full overflow-x-hidden rounded-2xl border border-blackLighter text-white">
      <div className="w-full bg-black p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Colliseam/New task</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 border-r border-blackLighter pr-6">
            <div className="mb-3">
              <label className="mb-1 block text-sm font-medium">Task title</label>
              <Input
                placeholder="Update Landing Page"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-lg bg-blackLight text-white"
              />
            </div>

            <div className="mb-3">
              <label className="mb-1 block text-sm font-medium">Description</label>
              <div className="rounded-lg border border-blackLighter bg-blackLight">
                <div className="flex items-center gap-1 border-b border-blackLighter px-2 py-1">
                  <button className="p-1 text-gray-400 hover:text-white">
                    <span className="font-bold">B</span>
                  </button>
                  <button className="p-1 text-gray-400 hover:text-white">
                    <span className="italic">I</span>
                  </button>
                  <button className="p-1 text-gray-400 hover:text-white">
                    <span className="underline">U</span>
                  </button>
                  <button className="p-1 text-gray-400 hover:text-white">
                    <ListBulletIcon className="h-4 w-4" />
                  </button>
                  <button className="p-1 text-gray-400 hover:text-white">
                    <CodeBracketIcon className="h-4 w-4" />
                  </button>
                </div>
                <Textarea
                  placeholder="Task description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[80px] border-none bg-transparent text-white focus:ring-0"
                />
              </div>
            </div>

            {images.length > 0 && (
              <div className="mb-3 grid grid-cols-2 gap-2">
                {images.map((image, index) => (
                  <div key={index} className="group relative">
                    <div className="relative h-36 overflow-hidden rounded-lg">
                      <Image src={image} alt="Task attachment" fill className="object-cover" />
                    </div>
                    <button
                      onClick={() => handleRemoveImage(index)}
                      className="absolute right-2 top-2 rounded-full bg-black/50 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="mb-3">
              <Button
                className="w-full justify-center border border-dashed border-[#2a2a2a] bg-transparent text-gray-400 hover:bg-[#1a1a1a]"
                onPress={() => fileInputRef.current?.click()}
                startContent={<PaperClipIcon className="h-5 w-5" />}
              >
                Add More
              </Button>
              <input type="file" ref={fileInputRef} onChange={handleFileUpload} multiple accept="image/*" className="hidden" />
            </div>

            <div className="mb-3">
              <label className="mb-2 block text-sm font-medium">Add sub task</label>
              {subtasks.map((subtask, index) => (
                <div key={subtask.id} className="mb-2 flex items-center gap-2">
                  <div className="flex-shrink-0 text-gray-400">
                    <ListBulletIcon className="h-5 w-5" />
                  </div>
                  <Input
                    placeholder="Sub task description"
                    value={subtask.text}
                    onChange={(e) => handleUpdateSubtask(subtask.id, e.target.value)}
                    className="flex-grow border-[#2a2a2a] bg-[#1a1a1a] text-white"
                  />
                  <button onClick={() => handleRemoveSubtask(subtask.id)} className="text-gray-400 hover:text-white">
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
              ))}
              <Button
                className="mt-1 w-full justify-center border border-dashed border-blackLighter bg-transparent text-gray-400 hover:bg-[#1a1a1a]"
                onPress={handleAddSubtask}
                startContent={<PlusIcon className="h-5 w-5" />}
              >
                Add new sub task
              </Button>
            </div>
          </div>

          <div className="col-span-1 space-y-3">
            <div className="flex w-full items-center justify-between">
              <label className="mb-1 block text-sm font-medium">Status</label>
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

            <div>
              <label className="mb-1 block text-sm font-medium">Priority</label>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="rounded-lg border-blackLighter bg-blackLight text-white"
                classNames={{
                  listbox: "bg-black border border-blackLighter rounded-lg text-white",
                  popoverContent: "bg-black text-white",
                  value: "flex items-center gap-2",
                }}
                renderValue={(items) => {
                  return items.map((item) => (
                    <div key={item.key} className="flex items-center gap-2 text-white">
                      <div
                        className={`h-3 w-3 rounded-full ${
                          item.key === "high" ? "bg-red-500" : item.key === "medium" ? "bg-yellow-500" : "bg-green-500"
                        }`}
                      ></div>
                      <span>{item.textValue}</span>
                    </div>
                  ));
                }}
              >
                <SelectItem key="high" className="flex h-8 w-full items-center rounded-lg bg-black text-white hover:bg-blackLight">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500"></div>
                    <span>High</span>
                  </div>
                </SelectItem>
                <SelectItem key="medium" className="flex h-8 w-full items-center rounded-lg bg-black text-white hover:bg-blackLight">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                    <span>Medium</span>
                  </div>
                </SelectItem>
                <SelectItem key="low" className="flex h-8 w-full items-center rounded-lg bg-black text-white hover:bg-blackLight">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-green-500"></div>
                    <span>Low</span>
                  </div>
                </SelectItem>
              </Select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Assignee</label>
              <Dropdown>
                <DropdownTrigger>
                  <Button className="w-full justify-between border border-blackLighter bg-blackLight text-white">
                    {selectedAssignee ? (
                      <div className="flex items-center gap-2">
                        <Avatar
                          src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${projectMembers.find((user) => user.id === selectedAssignee)?.avatar_url}`}
                          alt={projectMembers.find((user) => user.id === selectedAssignee)?.username || ""}
                          className="h-6 w-6"
                        />
                        <span>{projectMembers.find((user) => user.id === selectedAssignee)?.username}</span>
                      </div>
                    ) : (
                      <span className="text-gray-400">Select assignee</span>
                    )}
                  </Button>
                </DropdownTrigger>
                <DropdownMenu className="border border-blackLighter bg-blackLight text-white" aria-label="Assignee selection">
                  {projectMembers.map((user) => (
                    <DropdownItem key={user.id} onClick={() => setSelectedAssignee(user.id)} className="hover:bg-[#252525]">
                      <div className="flex items-center gap-2">
                        <Avatar
                          src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${user.avatar_url}`}
                          alt={user.username}
                          className="h-6 w-6"
                        />
                        <span>{user.username}</span>
                      </div>
                    </DropdownItem>
                  ))}
                </DropdownMenu>
              </Dropdown>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Due date</label>
              <Input
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="border-blackLighter bg-blackLight text-white"
              />
            </div>
          </div>
        </div>

        <Divider className="my-3 bg-[#2a2a2a]" />

        <div className="flex justify-end gap-2">
          <Button className="rounded-full bg-transparent text-white hover:bg-[#1a1a1a]" onPress={onClose}>
            Cancel
          </Button>
          <Button className="rounded-full bg-blue-600 text-white" onPress={handleSubmit} disabled={!title}>
            Create
          </Button>
        </div>
      </div>
    </div>
  );
}
