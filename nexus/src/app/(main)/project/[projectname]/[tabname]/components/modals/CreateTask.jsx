'use client'

import { createClient } from '@/utils/supabase/client'
import { useState, useEffect } from "react"
import { usePathname, useRouter } from 'next/navigation';
import React from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import Image from "next/image";

import { Modal, ModalContent, useDisclosure, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@nextui-org/react";

export default function CreateTask({projectName, sectionTitle, category, chName, onClose}) {
    const supabase = createClient()
    // const pathname = usePathname()
    const router = useRouter()
    const [taskTitle, setTaskTitle] = useState("");
    const [description, setDescription] = useState("");
    const [tags, setTags] = useState([]);
    const [assignedMembers, setAssignedMembers] = useState([]);
    const [dueDate, setDueDate] = useState(null);
    const [priority, setPriority] = useState("low");
    const [members, setMembers] = useState([]);

    useEffect(() => {
        // let sectionTitlee = pathname.split("/")[5];
        const fetchMembers = async () => {
            try {
                const { data: project, error } = await supabase
                    .from("projects")
                    .select("list_members")
                    .eq("name", projectName)
                    .single();
                if (error) throw error;

                const memberData = await Promise.all(
                    project.list_members.map(async (userID) => {
                        const { data, error } = await supabase
                            .from("profiles")
                            .select("username, avatar_url")
                            .eq("id", userID)
                            .single();
                        if (error) throw error;
                        return data;
                    })
                );
                setMembers(memberData);
            } catch (error) {
                console.error(error);
            }
        };

        fetchMembers();
    }, [projectName]);

    const handleAssignMember = (member) => {
        if (!assignedMembers.includes(member)) {
            setAssignedMembers([...assignedMembers, member]);
        }
    };

    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    const createSection = async () => {
        try{
            const { error } = await supabase
                .from('kanban_board')
                .insert([{
                    sectionTitle: sectionTitle,
                    pairedChannel: chName,
                    title: taskTitle,
                    description: description,
                    tags: tags,
                    assignedMembers: assignedMembers,
                    pairedCategory: category,
                    pairedProject: projectName,
                    priorityLevel: priority,
                    dueDate: dueDate
                }])
            if(error){
                throw error;
            }
            if(!error){
                onClose();
                {{ edit_1 }} // Refresh the page after creating a task
                router.refresh();
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handleTagInput = (e) => {
        if (e.key === 'Enter' && e.target.value.trim() !== '') {
            if (tags.length < 5) {
                setTags([...tags, e.target.value.trim()]);
                e.target.value = ''; // Clear the input
            } else {
                alert('You can only add up to 5 tags.');
            }
        }
    };

    const removeTag = (indexToRemove) => {
        setTags(tags.filter((_, index) => index !== indexToRemove));
    };

    return (<>
        <div className={`no-scrollbar top-0 flex h-full w-full items-center justify-center`}>
            <div className=" mb-6 bg-black p-4 border-2 border-blackLighter flex flex-col space-y-4 rounded-3xl w-full h-max">
                <h1 className="text-white font-bold text-xl">Create a Task</h1>


                <h1 className="text-white font-bold text-lg">Task Title</h1>
                <input
                    onChange={(e) => {
                        setTaskTitle(e.target.value);
                    }}
                    placeholder='Task Title'
                    className="h-8 w-full rounded-2xl border border-transparent bg-blackLight p-2 text-white/50 placeholder:text-white/50 focus:border-white/50 focus:outline-none"
                />
                <h1 className="text-white font-bold text-lg">Description</h1>
                <textarea
                    onChange={(e) => {
                        setDescription(e.target.value);
                    }}
                    placeholder='Task Description'
                    className="h-16 w-full rounded-2xl border border-transparent bg-blackLight p-2 text-white/50 placeholder:text-white/50 focus:border-white/50 focus:outline-none"
                />
                <h1 className="text-white font-bold text-lg">Due Date</h1>
                <DatePicker
                    selected={dueDate}
                    onChange={(date) => setDueDate(date)}
                    placeholderText="Select a due date"
                    className="z-50 h-8 w-full rounded-2xl border border-transparent bg-blackLight p-2 text-white/50 placeholder:text-white/50 focus:border-white/50 focus:outline-none"
                    popperClassName="z-60"
                />
                <h1 className="text-white font-bold text-lg">Priority</h1>
                <Dropdown className='z-0'>
                    <DropdownTrigger>
                        <button className="z-0 flex items-center h-8 w-full rounded-2xl border border-transparent bg-blackLight p-2 text-white/50 focus:border-white/50 focus:outline-none">
                            {priority.charAt(0).toUpperCase() + priority.slice(1)}
                        </button>
                    </DropdownTrigger>
                    <DropdownMenu
                        onAction={(key) => setPriority(key)}
                        aria-label="Priority Selection"
                        className='z-0 rounded-2xl bg-black border-2 border-blackLighter'
                    >
                        <DropdownItem key="low" className='text-white hover:bg-blackLight'>Low</DropdownItem>
                        <DropdownItem key="medium" className='text-white hover:bg-blackLight'>Medium</DropdownItem>
                        <DropdownItem key="high" className='text-white hover:bg-blackLight'>High</DropdownItem>
                    </DropdownMenu>
                </Dropdown>
                <h1 className="text-white font-bold text-lg">Tags</h1>
                <input
                    onKeyDown={handleTagInput}
                    placeholder='Tags'
                    className="h-8 w-full rounded-2xl border border-transparent bg-blackLight p-2 text-white/50 placeholder:text-white/50 focus:border-white/50 focus:outline-none"
                />
                <div className="text-white">
                    {tags.map((tag, index) => (
                        <span
                            key={index}
                            onClick={() => removeTag(index)}
                            className="inline-block bg-gray-700 text-white px-2 py-1 rounded-full mr-2 cursor-pointer"
                        >
                            {tag} &times;
                        </span>
                    ))}
                </div>
                <h1 className="text-white font-bold text-lg">Assign Members</h1>
                <Dropdown>
                    <DropdownTrigger>
                        <button className="flex items-center h-10 w-full rounded-3xl border border-transparent bg-blackLight p-4 text-white/50 focus:border-white/50 focus:outline-none">
                            Select Members
                        </button>
                    </DropdownTrigger>
                    <DropdownMenu className='rounded-3xl bg-black border-2 border-blackLighter'>
                        {members.map((member, index) => (
                            <DropdownItem key={index} onClick={() => handleAssignMember(member)}>
                                <div className="flex items-center text-white hover:bg-blackLight rounded-full">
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
                    {assignedMembers.map((member, index) => (
                        <span key={index} className="inline-block bg-gray-700 text-white px-2 py-1 rounded-full mr-2">
                            {member.username}
                        </span>
                    ))}
                </div>
                <div className='w-full flex justify-center'>
                    <button onClick={createSection} className="bg-primary font-bold text-white px-2 py-1 rounded-full w-1/2">Create</button>
                </div>
            </div>
        </div>
        
        <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="xs" hideCloseButton scrollBehavior="inside">
            <ModalContent>{(onClose) => <CreateKanbanSection projectName={prjName} category={category} chName={chName} onClose={onClose} />}</ModalContent>
        </Modal>
    </>)
}
