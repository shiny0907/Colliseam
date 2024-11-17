"use client";

import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function CreateChannelModal({ prjName, category, onClose }) {
  const supabase = createClient();
  const router = useRouter();

  const channelTypes = ["Kanban Board", "Chat", "Discussion", "Voice Chat"];
  const [channelName, setChannelName] = useState("");
  const [tabName, setTabName] = useState("");
  const [channelType, setChannelType] = useState("");
  const [channelVisibility, setChannelVisibility] = useState("public");

  const createChannel = async () => {
    try {
      const { data, error } = await supabase.rpc("create_project_channels", {
        prjName: prjName,
        channel_name: channelName,
        channel_type: channelType,
        visibility: channelVisibility,
        tabName: tabName,
      });
      if (error) {
        console.error(error);
        return;
      }
    } catch (error) {
      console.error(error);
    }
  };
  const addProjectChannel = async () => {
    try {
      const { data, error } = await supabase.rpc("append_to_channels", {
        prjname: prjName,
        channelname: channelName,
        channeltype: channelType,
        channelvisibility: channelVisibility,
        tabname: tabName,
      });
      if (error) {
        console.error(error);
        return;
      }
      if (!error) {
        onClose();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const createProjectChannel = async () => {
    try {
      const { data: channelInfo, error } = await supabase.from("project_channels").select("*").eq("project_name", prjName).single();
      if (error) {
        // no channels exist
        await createChannel();
        console.error(error);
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
  };

  // useEffect(() => {
    console.log('Category',category)
  // },[])

  return (
    <div className={`no-scrollbar top-0 h-full w-full overflow-hidden`}>
      <div className="grid-row-5 grid h-[30rem] w-full overflow-hidden rounded-3xl border border-blackLight bg-black p-5">
        <div className="row-start-1 row-end-4">
          <div className="flex flex-col text-white">
            <div className="mb-5 flex w-full items-center justify-center">
              <h1 className="text-xl font-bold">Create Category/Channel</h1>
            </div>
            <label className="font-bold text-white">Create new Category?</label>
            <select className="mb-3 w-full rounded-full bg-blackLighter px-3 py-2 focus:outline-none" onChange={(e) => setTabName(e.target.value)}>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
            {tabName === "yes" && (
              <>
                <label className="font-bold text-white">Category Name</label>
                <input
                  type="text"
                  className="mt-2 w-full rounded-full bg-blackLighter px-3 py-2 focus:outline-none"
                  placeholder="Category Name"
                  onChange={(e) => setChannelName(e.target.value)}
                />
              </>
            )}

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
                onClick={createProjectChannel}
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
