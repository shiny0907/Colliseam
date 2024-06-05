"use client";
import { useVisibility } from "@/app/(main)/ui/statemanagement/VisibilityContext";
export default function CreatePost() {
  const { isVisible, toggleVisibility } = useVisibility();

  return (
    <div className="fixed w-lvw h-lvh flex items-center justify-center bg-[#00000050] z-50 top-0 left-0">
      <div className="h-11/12 w-full md:w-7/12">
        <div className="flex flex-col items-center justify-center h-full w-full ">
          <div className="flex flex-col items-center bg-[#ffffff] w-4/5 h-3/4 p-4 rounded-3xl">
            <div className="flex justify-start w-full font-bold text-base mb-2">Create Post</div>
            <div className="flex space-x-4 w-full justify-start mb-4">
              <button className="bg-gray text-textColor text-sm font-semibold rounded-full py-2 px-4">Select Community</button>
              <button className="bg-gray text-textColor text-sm font-semibold rounded-full py-2 px-4">Type of Post</button>
            </div>
            <div className=" flex flex-col space-y-6 justify-start w-full font-bold text-base mb-4">
              <input type="text" placeholder="Type Here" className="w-full h-10 bg-gray rounded-full p-2 text-textColor font-normal" />

              <div className="p-2 flex flex-col rounded-3xl bg-gray">
                <div className="p-2">iji1jij</div>
                <textarea
                  name=""
                  id=""
                  cols="30"
                  rows="10"
                  placeholder="Type Here"
                  className="resize-none w-full h-full rounded-3xl p-2 bg-gray text-textColor font-normal
                    focus:outline-none focus:border-none focus:ring-primary focus:ring-opacity-50                  
                  "
                />
              </div>
            </div>
            <div className="flex w-full ">
              <div className="flex space-x-2 mr-auto ">
                <button
                  onClick={() => toggleVisibility(!isVisible)}
                  className="text-[#1E1E1E] text-sm font-semibold rounded-full py-2 px-4
                                border border-[#1E1E1E] border-opacity-50"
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
                <button onClick={() => toggleVisibility(!isVisible)} className="bg-primary text-white text-sm font-semibold rounded-full py-2 px-4">
                  Post
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
