"use client";

import React, { useState } from "react";
import { createCommunity } from "./serverSideFunctions";
import { useVisibility } from "@/app/(main)/ui/statemanagement/VisibilityContext";

export default function CreateCommunity() {
  const { isVisible, toggleVisibility } = useVisibility();
  const [community, setCommunity] = useState({
    name: "",
    description: "",
    website: "",
  });

  const handleCreate = async () => {
    const formData = new FormData(document.getElementById("image-form"));
    await createCommunity(community, formData);
  };

  const handleChange = (e) => {
    setCommunity({
      ...community,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="fixed w-lvw h-lvh flex items-center justify-center bg-[#00000050] z-50 top-0 left-0">
      <div className="h-11/12 w-full md:w-7/12">
        <div className="flex flex-col items-center justify-center h-full w-full">
          <div className="flex flex-col items-center bg-[#ffffff] w-4/5 h-3/4 p-4 rounded-3xl text-textColor">
            <div className="flex justify-start w-full font-bold text-base mb-2">Create Community</div>
            <div className="flex flex-col space-y-6 justify-start w-full text-base mb-4">
              <input
                type="text"
                name="name"
                value={community.name}
                onChange={handleChange}
                placeholder="Community Name"
                className="w-full h-10 bg-gray rounded-full p-2 text-textColor font-normal"
              />
              <textarea
                name="description"
                value={community.description}
                onChange={handleChange}
                placeholder="Community Description"
                className="resize-none w-full h-full rounded-3xl p-2 bg-gray text-textColor font-normal"
              />
              <div className="flex space-x-4 w-full justify-start mb-4 items-center">
                <form id="image-form">
                  <h2 className="text-base">Icon</h2>
                  <input type="file" name="icon" className="w-full h-10 bg-gray rounded-full p-2 text-textColor font-normal leading-none" />
                  <h2 className="text-base">Banner</h2>
                  <input type="file" name="banner" className="w-full h-10 bg-gray rounded-full p-2 text-textColor font-normal leading-none" />
                </form>
              </div>
              <input
                type="text"
                name="website"
                value={community.website}
                onChange={handleChange}
                placeholder="Community Website"
                className="w-full h-10 bg-gray rounded-full p-2 text-textColor font-normal"
              />
            </div>
            <div className="flex w-full ">
              <div className="flex space-x-2 mr-auto ">
                <button
                  className="text-[#1E1E1E] text-sm font-semibold rounded-full py-2 px-4
                                border border-[#1E1E1E] border-opacity-50
                            "
                  onClick={() => toggleVisibility(!isVisible)}
                >
                  Cancel
                </button>{" "}
              </div>
              <div className="flex space-x-2 ml-auto ">
                <button
                  className="text-[#1E1E1E] text-sm font-semibold rounded-full py-2 px-4
                                border border-[#1E1E1E] border-opacity-50
                            "
                >
                  Save Draft
                </button>
                <button className="bg-primary text-white text-sm font-semibold rounded-full py-2 px-4" onClick={handleCreate}>
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
