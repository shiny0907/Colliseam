"use client";

import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Image from "next/image";
import { useNavigation } from "@/lib/store/zustand/navigation";
import { useProject } from "@/app/(main)/project/context/ProjectContext";
import { Modal, ModalContent, useDisclosure, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@heroui/react";

export default function CreateTask({ columnID, onClose }: { columnID: number; onClose: () => void; channelID: number }) {
  const supabase = createClient();
  const { channelID } = useNavigation();
  const { project } = useProject();
  const router = useRouter();
  const [taskTitle, setTaskTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [tags, setTags] = useState<string[]>([]);
  const [assignedMembers, setAssignedMembers] = useState<any>([]);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [priority, setPriority] = useState<"low" | "mid" | "high">("low");
  const [members, setMembers] = useState<any>([]);

  useEffect(() => {
    // let sectionTitlee = pathname.split("/")[5];
    const fetchMembers = async () => {
      try {
        const { data: projectMembers, error } = await supabase
          .from("project_members")
          .select("user_id, profiles (id, username, avatar_url)") // @ts-expect-error
          .eq("project_id", project?.id);
        if (error) throw error;

        const memberData = projectMembers.map((member) => member.profiles);
        setMembers(memberData);
      } catch (error) {
        console.error(error);
      }
    };

    fetchMembers();
  }, [project?.id]);

  const handleAssignMember = (member: any) => {
    if (!assignedMembers.includes(member)) {
      setAssignedMembers([...assignedMembers, member]);
    }
  };

  const createTask = async () => {
    try {
      // @ts-expect-error
      const { error } = await supabase.from("kanban_board").insert([
        {
          title: taskTitle,
          description: description,
          tags: tags,
          assignedMembers: assignedMembers,
          priorityLevel: priority,
          dueDate: dueDate,
          column: columnID,
          paired_channel: channelID,
          project_id: project?.id,
        },
      ]);
      if (error) {
        throw error;
      }
      if (!error) {
        onClose();
        router.refresh();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleTagInput = (e: any) => {
    if (e.key === "Enter" && e.target.value.trim() !== "") {
      if (tags.length < 5) {
        setTags([...tags, e.target.value.trim()]);
        e.target.value = ""; // Clear the input
      } else {
        alert("You can only add up to 5 tags.");
      }
    }
  };

  const removeTag = (indexToRemove: number) => {
    setTags(tags.filter((_, index) => index !== indexToRemove));
  };

  return (
    <>
      <div className={`no-scrollbar top-0 flex h-full w-full items-center justify-center`}>
        <div className="mb-6 flex h-max w-full flex-col space-y-4 rounded-3xl border-2 border-blackLighter bg-black p-4">
          <h1 className="text-xl font-bold text-white">Create a Task</h1>

          <h1 className="text-lg font-bold text-white">Task Title</h1>
          <input
            onChange={(e) => {
              setTaskTitle(e.target.value);
            }}
            placeholder="Task Title"
            className="h-8 w-full rounded-2xl border border-transparent bg-blackLight p-2 text-white/50 placeholder:text-white/50 focus:border-white/50 focus:outline-none"
          />
          <h1 className="text-lg font-bold text-white">Description</h1>
          <textarea
            onChange={(e) => {
              setDescription(e.target.value);
            }}
            placeholder="Task Description"
            className="h-16 w-full rounded-2xl border border-transparent bg-blackLight p-2 text-white/50 placeholder:text-white/50 focus:border-white/50 focus:outline-none"
          />
          <h1 className="text-lg font-bold text-white">Due Date</h1>
          <DatePicker
            selected={dueDate}
            onChange={(date) => setDueDate(date)}
            placeholderText="Select a due date"
            className="z-50 h-8 w-full rounded-2xl border border-transparent bg-blackLight p-2 text-white/50 placeholder:text-white/50 focus:border-white/50 focus:outline-none"
            popperClassName="z-60"
          />
          <h1 className="text-lg font-bold text-white">Priority</h1>
          <Dropdown className="z-0">
            <DropdownTrigger>
              <button className="z-0 flex h-8 w-full items-center rounded-2xl border border-transparent bg-blackLight p-2 text-white/50 focus:border-white/50 focus:outline-none">
                {priority.charAt(0).toUpperCase() + priority.slice(1)}
              </button>
            </DropdownTrigger>
            <DropdownMenu
              onAction={(key) => setPriority(key as "low" | "mid" | "high")}
              aria-label="Priority Selection"
              className="z-0 rounded-2xl border-2 border-blackLighter bg-black"
            >
              <DropdownItem key="low" className="text-white hover:bg-blackLight">
                Low
              </DropdownItem>
              <DropdownItem key="medium" className="text-white hover:bg-blackLight">
                Medium
              </DropdownItem>
              <DropdownItem key="high" className="text-white hover:bg-blackLight">
                High
              </DropdownItem>
            </DropdownMenu>
          </Dropdown>
          <h1 className="text-lg font-bold text-white">Tags</h1>
          <input
            onKeyDown={handleTagInput}
            placeholder="Tags"
            className="h-8 w-full rounded-2xl border border-transparent bg-blackLight p-2 text-white/50 placeholder:text-white/50 focus:border-white/50 focus:outline-none"
          />
          <div className="text-white">
            {tags.map((tag, index) => (
              <span
                key={index}
                onClick={() => removeTag(index)}
                className="mr-2 inline-block cursor-pointer rounded-full bg-gray-700 px-2 py-1 text-white"
              >
                {tag} &times;
              </span>
            ))}
          </div>
          <h1 className="text-lg font-bold text-white">Assign Members</h1>
          <Dropdown>
            <DropdownTrigger>
              <button className="flex h-10 w-full items-center rounded-3xl border border-transparent bg-blackLight p-4 text-white/50 focus:border-white/50 focus:outline-none">
                Select Members
              </button>
            </DropdownTrigger>
            <DropdownMenu className="rounded-3xl border-2 border-blackLighter bg-black">
              {members.map((member: any, index: number) => (
                <DropdownItem key={index} onClick={() => handleAssignMember(member)}>
                  <div className="flex items-center rounded-full text-white hover:bg-blackLight">
                    <Image
                      src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${member.avatar_url}`}
                      alt={member.username}
                      width={30}
                      height={30}
                      className="rounded-full"
                    />
                    <span className="ml-2">{member.username}</span>
                  </div>
                </DropdownItem>
              ))}
            </DropdownMenu>
          </Dropdown>
          <div className="text-white">
            {assignedMembers.map((member: any, index: number) => (
              <span key={index} className="mr-2 inline-block rounded-full bg-gray-700 px-2 py-1 text-white">
                {member.username}
              </span>
            ))}
          </div>
          <div className="flex w-full justify-center">
            <button onClick={createTask} className="w-1/2 rounded-full bg-primary px-2 py-1 font-bold text-white">
              Create
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
