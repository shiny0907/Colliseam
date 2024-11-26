"use client";

import { createClient } from "@/utils/supabase/client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateChannelModal({ prjName, category, onClose }) {
  const supabase = createClient();
  const router = useRouter();

  const channelTypes = ["Kanban Board", "Chat", "Discussion", "Voice Chat (Coming Soon)"];
  const [channelname, setChannelName] = useState("");
  const [tabname, setTabName] = useState(category);
  const [prjname, setProjectName] = useState(prjName);
  const [channeltype, setChannelType] = useState("Kanban Board");
  const [channelvisibility, setChannelVisibility] = useState("public");

  async function createChannel() {
    try {
      // Validation
      if (!channelname.trim() || !prjname || !tabname || !channeltype || !channelvisibility) {
        console.error("All fields are required", {
          channelname: channelname.trim(),
          prjname,
          tabname,
          channeltype,
          channelvisibility
        });
        return;
      }

      console.log("Making RPC call with params:", {
        prjname,
        channelname, 
        channeltype, 
        channelvisibility, 
        tabname
      });

      const { data, error } = await supabase
        .rpc('append_to_channels', {
          prjname,
          channelname, 
          channeltype, 
          channelvisibility, 
          tabname
        });

      if (error) {
        console.error("RPC Error:", error);
        // You might want to show this error to the user
        return;
      }

      console.log("Channel created successfully:", data);
      
      // Verify the update by fetching the updated channels
      const { data: verifyData, error: verifyError } = await supabase
        .from('project_channels')
        .select('channels')
        .eq('project_name', prjname)
        .eq('categoryTitle', tabname)
        .single();
        
      if (verifyError) {
        console.error("Verification Error:", verifyError);
      } else {
        console.log("Updated channels:", verifyData);
      }

      onClose();
      router.refresh();
    } catch (error) {
      console.error("Error creating channel:", error);
    }
  }
  console.log('Category', category)

  return (
    <div className={`no-scrollbar top-0 h-full w-full overflow-hidden`}>
      <div className="grid-row-5 grid h-[30rem] w-full overflow-hidden rounded-3xl border border-blackLight bg-black p-5">
        <div className="row-start-1 row-end-4">
          <div className="flex flex-col text-white">
            <div className="mb-5 flex w-full items-center justify-center">
              <h1 className="text-xl font-bold">Create Channel</h1>
            </div>
            <label className="font-bold text-white">Channel Name</label>
            <input
              type="text"
              className="mb-3 w-full rounded-full bg-blackLighter px-3 py-2 focus:outline-none"
              onChange={(e) => setChannelName(e.target.value)}
            />
          </div>
          <div className="flex flex-col text-white">
            <label className="text-white">Channel Type</label>
            <select
              className="mb-3 w-full rounded-full bg-blackLighter px-3 py-2 focus:outline-none"
              onChange={(e) => setChannelType(e.target.value)}
            >
              {channelTypes.map((type, index) => (
                <option key={index} value={type} onChange={(e) => setChannelType(e.target.value)}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col text-white">
            <label className="text-white">Channel Visibility</label>
            <select
              className="mb-3 w-full rounded-full bg-blackLighter px-3 py-2 focus:outline-none"
              onChange={(e) => setChannelVisibility(e.target.value)}
            >
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </div>
        </div>
        <div className="row-start-5 flex w-full justify-between">
          <div className="flex w-full items-center">
            <div className="">
              <button onClick={() => onClose()} className="w-max rounded-full bg-blackLighter px-3 py-2 font-semibold text-white hover:bg-blackLight">
                Cancel
              </button>
            </div>
            <div className="ml-auto">
              <button
                onClick={createChannel}
                className="w-max rounded-full bg-blackLighter px-3 py-2 font-semibold text-white hover:bg-blackLight"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
