import { useState, useRef } from "react";
import { useVisibility } from "@/app/ui/statemanagement/VisibilityContext";

export default function CreateCommunity() {
  const { toggleVisibility } = useVisibility();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [website, setWebsite] = useState("");
  const iconRef = useRef();
  const bannerRef = useRef();

  const handleCreate = async () => {};

  return (
    <div className="fixed w-lvw h-lvh flex items-center justify-center bg-[#00000050] z-50 top-0 left-0">
      <div className="h-11/12 w-full md:w-7/12">
        <div className="flex flex-col items-center justify-center h-full w-full">
          <div className="flex flex-col items-center bg-[#ffffff] w-4/5 h-3/4 p-4 rounded-3xl text-textColor">
            <div className="flex justify-start w-full font-bold text-base mb-2">Create Community</div>
            <div className="flex flex-col space-y-6 justify-start w-full text-base mb-4">
              <input
                type="text"
                placeholder="Community Name"
                className="w-full h-10 bg-gray rounded-full p-2 text-textColor font-normal"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <textarea
                name=""
                id=""
                cols="30"
                rows="10"
                placeholder="Community Description"
                className="resize-none w-full h-full rounded-3xl p-2 bg-gray text-textColor font-normal"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />{" "}
              <div className="flex space-x-4 w-full justify-start mb-4 items-center">
                <h2 className="text-base">Icon</h2>
                <input ref={iconRef} type="file" className="w-full h-10 bg-gray rounded-full p-2 text-textColor font-normal leading-none" />
                <h2 className="text-base">Banner</h2>
                <input ref={bannerRef} type="file" className="w-full h-10 bg-gray rounded-full p-2 text-textColor font-normal leading-none" />
              </div>
              <input
                type="text"
                placeholder="Community Website"
                className="w-full h-10 bg-gray rounded-full p-2 text-textColor font-normal"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>
            <div className="flex w-full ">
              <div className="flex space-x-2 mr-auto ">
                <button
                  onClick={() => toggleVisibility("")}
                  className="text-[#1E1E1E] text-sm font-semibold rounded-full py-2 px-4
                                border border-[#1E1E1E] border-opacity-50
                            "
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
                <button onClick={handleCreate} className="bg-primary text-white text-sm font-semibold rounded-full py-2 px-4">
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
