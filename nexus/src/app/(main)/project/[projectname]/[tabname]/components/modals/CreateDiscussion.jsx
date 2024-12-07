'use client'

import { useState } from 'react'

import { useRouter, usePathname } from 'next/navigation'

import { createDiscussion, getDiscussionTable } from "@/utils/supabase/functions"

export default function CreateDiscussion({ projectName, category, chName, onClose }) {
    // const supabase = createClient()
    const router = useRouter()
    const pathname = usePathname()
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    // const [isDisabled, setIsDisabled] = useState(false)

    // const createDiscussion = async () => {
    //     try{
    //         {/*
    //             A Discussion table needs:
    //                 Project Discussion Table:
    //                     - Name format: projectName_category_chName_discussion# (e.g. "Project1_Main_Frontend_discussion1")
    //                 Outside:
    //                     - Name of Discussion
    //                     - Description
    //                     - Date Created
    //                     - Created By
    //                 Inside:
    //                     - Name of Discussion at the top instead of "Chat"
    //                     - Like group chat
    //         */}
    //         let tableName = projectName + "_" + category + "_" + chName + "_discussion"
    //         // Create a new table for the discussion
    //         const { data: tableData, error } = await supabase.rpc("create_project_msg_table", {
    //             table_name: tableName.toString(),
    //         });
    //         console.log("New Message Table Created for", projectName, "With name of", tableName);
    //         if (error) throw error;
    //         if(!error) {
    //             console.log("New Message Table Created for", projectName, "With name of", tableName);
    //         }

    //         // Add discussion to organizer table
    //         const { data: discussionOrganizer, error: discussionOrganizerError } = await supabase
    //             .from("project_discussions")
    //             .insert([{
    //                 discussionID: tableData.id,
    //                 projectName: projectName,
    //                 categoryName: category,
    //                 channelName: chName,
    //                 discussionName: title,
    //                 description: description,
    //                 created_by: supabase.auth.user().email, // Change to username later
    //                 description: description,
    //                 tableName: tableName,
    //             }])
            
    //         if (discussionOrganizerError) throw discussionOrganizerError;
    //         if(!discussionOrganizerError) {
    //             console.log("Discussion added to organizer table");
    //             router.push(pathname)
    //         }

    //     } catch (error) {
    //         console.log("Error creating new message table:", error.message);
    //     }
    // }

    const createDiscussionTalk = async () => {
        // setIsDisabled(true)
        try{
            {/*
                A Discussion table needs:
                    Project Discussion Table:
                        - Name format: projectName_category_chName_discussion# (e.g. "Project1_Main_Frontend_discussion1")
                    Outside:
                        - Name of Discussion
                        - Description
                        - Date Created
                        - Created By
                    Inside:
                        - Name of Discussion at the top instead of "Chat"
                        - Like group chat
            */}
            const createDiscussionTable = async () => {
                const create = await createDiscussion(projectName, category, chName, title, description)
                console.log("Discussion created:", create)
                if (create) {
                    onClose()
                    await getDiscussionTable(projectName, category, chName)
                }
            };
            await createDiscussionTable()

        } catch (error) {
            console.log("Error creating new message table:", error.message);
        }
    }


    return (
        <div className={`no-scrollbar top-0 flex flex-col h-full w-full items-center justify-center overflow-hidden`}>
            <div className="bg-black rounded-3xl border border-blackLighter p-5 w-full flex flex-col space-y-2">

                <div className="flex flex-col space-y-2 w-full">
                    <h1 className="font-bold text-lg text-white">Create New Discussion</h1>
                    <div className="flex flex-col space-y-3">
                        <div className="flex flex-col space-y-2">
                            <h1 className="font-semibold text-white">Title<span className="text-red-500">*</span></h1>
                            <input
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full h-10 p-4 bg-blackLight text-white border-transparent rounded-3xl focus:outline-none "
                            />
                        </div>
                        <div className="flex flex-col space-y-2">
                            <h1 className="font-semibold text-white">Description<span className="text-red-500">*</span></h1>
                            <input
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="w-full h-10 p-4 bg-blackLight text-white border-transparent rounded-3xl focus:outline-none "
                            />
                        </div>
                    </div>
                </div>
                <div className="w-full flex">
                    <button onClick={onClose} className='bg-blackLighter px-3 py-2 rounded-full h-max w-max font-semibold text-white'>
                        Cancel
                    </button>
                    <button onClick={createDiscussionTalk} className={`ml-auto bg-primary px-3 py-2 rounded-full h-max w-max font-semibold text-white`}>
                        Create
                    </button>
                </div>

            </div>
            
        </div>
    )

}