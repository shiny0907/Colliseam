'use client'

import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function CreateChannelModal({prjName, onClose}) {
    const supabase = createClient();
    const router = useRouter();

    const channelTypes = ["Kanban Board", "Chat", "Discussion", "Voice Chat"];
    const [channelName, setChannelName] = useState("");
    const [tabName, setTabName] = useState("");
    const [channelType, setChannelType] = useState("");
    const [channelVisibility, setChannelVisibility] = useState("public");

    
    const createChannel = async () => {
        try{
            const { data, error } = await supabase.rpc("create_project_channels", { 
                prjName: prjName, 
                channel_name: channelName,
                channel_type: channelType,
                visibility: channelVisibility,
                tabName: tabName
            });
            if (error) {
                console.error(error);
                return;
            }
        } catch (error) {
            console.error(error);
        }
    }
    const addProjectChannel = async () => {
        try{
            const { data, error } = await supabase.rpc("append_to_channels", { 
                prjname: prjName, 
                channelname: channelName,
                channeltype: channelType,
                channelvisibility: channelVisibility,
                tabname: tabName
            });
            if (error) {
                console.error(error);
                return;
            }
            if(!error) {
                onClose();
            }
        } catch (error) {
            console.error(error);
        }
    }

    const createProjectChannel = async () => {
        try{
            const { data: channelInfo, error } = await supabase
                .from("project_channels")
                .select("*")
                .eq("project_name", prjName)
                .single();
            if (error) {
                // no channels exist
                await createChannel();
                console.error(error)
            }
            if (!error) {
                // channels exist
                await addProjectChannel();
                onClose();
            }

            router.refresh();
        } catch (error) {
            console.error(error);
        }
    }

    return (
        <div className={`no-scrollbar w-full h-full top-0 overflow-hidden`}>
            <div className="p-5 bg-black border border-blackLight overflow-hidden grid grid-row-5 rounded-3xl w-full h-[30rem]">
                <div className="row-start-1 row-end-4">
                    <div className="flex flex-col text-white">
                        <div className="w-full flex items-center justify-center mb-5">
                            <h1 className="text-xl font-bold">Create Category/Channel</h1>
                        </div>
                        <label className="text-white font-bold">Create new Category?</label>
                        <select
                            className="bg-blackLighter px-3 py-2 rounded-full w-full focus:outline-none mb-3"
                            onChange={(e) => setTabName(e.target.value)}>
                            <option value="yes">Yes</option>
                            <option value="no">No</option>
                        </select>
                        {tabName === "yes" && (
                            <>
                                <label className="text-white font-bold">Category Name</label>
                                <input 
                                    type="text" 
                                    className="bg-blackLighter px-3 py-2 rounded-full w-full focus:outline-none mt-2" 
                                    placeholder="Category Name"
                                    onChange={(e) => setChannelName(e.target.value)} />
                            </>
                        )}
                    
                        <label className="text-white font-bold">Channel Name</label>
                        <input 
                            type="text" 
                            className="bg-blackLighter px-3 py-2 rounded-full w-full focus:outline-none mb-3" 
                            onChange={(e) => setChannelName(e.target.value)} />
                    </div>
                    <div className="flex flex-col text-white">
                        <label className="text-white">Channel Type</label>
                        <select className="bg-blackLighter px-3 py-2 rounded-full w-full focus:outline-none mb-3" onChange={(e) => setChannelType(e.target.value)}>
                            {channelTypes.map((type, index) => (
                                <option 
                                    key={index} 
                                    value={type}
                                    onChange={(e) => setChannelType(e.target.value)}
                                >{type}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex flex-col text-white">
                        <label className="text-white">Channel Visibility</label>
                        <select 
                            className="bg-blackLighter px-3 py-2 rounded-full w-full focus:outline-none mb-3" 
                            onChange={(e) => setChannelVisibility(e.target.value)}>
                            <option value="public">Public</option>
                            <option value="private">Private</option>
                        </select>
                    </div>
                </div>
                <div className="w-full row-start-5 flex justify-between">
                    <div className="flex w-full items-center">
                        <div className="">
                            <button onClick={() => onClose()} className='text-white bg-blackLighter px-3 py-2 rounded-full w-max font-semibold hover:bg-blackLight'>Cancel</button>
                        </div>
                        <div className="ml-auto">
                            <button onClick={createProjectChannel} className='text-white bg-blackLighter px-3 py-2 rounded-full w-max font-semibold hover:bg-blackLight'>Create</button>
                        </div>
                    </div>
                </div>

            </div>
        </div>

    )
}
