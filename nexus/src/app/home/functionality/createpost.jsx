"use client";
import { useVisibility } from "@/app/home/statemanagement/VisibilityContext";
export default function CreatePost() {
  const { isVisible, toggleVisibility } = useVisibility();

  return (
    <div className="w-full h-full flex items-center">
      <div className="h-11/12 w-full">
        <div className="flex flex-col items-center justify-center h-full w-full">
          <div className="flex flex-col items-center bg-[#ffffff] w-4/5 h-3/4 p-4 rounded-3xl">
            <div className="flex justify-start w-full font-bold text-base mb-2">Create Post</div>
            <div className="flex space-x-4 w-full justify-start mb-4">
              <button className="bg-[#EAEBED] text-[#1E1E1E] text-sm font-semibold rounded-full py-2 px-4">Select Community</button>
              <button className="bg-[#EAEBED] text-[#1E1E1E] text-sm font-semibold rounded-full py-2 px-4">Type of Post</button>
            </div>
            <div className="flex flex-col space-y-6 justify-start w-full font-bold text-base mb-4">
              <input
                type="text"
                placeholder="Type Here"
                className="w-full h-10 border border-[#1E1E1E] border-opacity-50 rounded-full p-2
                            focus:outline-none focus:border-[#1E1E1E] focus:border-opacity-100
                        "
              />

              <textarea
                name=""
                id=""
                cols="30"
                rows="10"
                placeholder="Type Here"
                className="resize-none w-full h-full border border-[#1E1E1E] border-opacity-50 rounded-3xl p-2
                            focus:outline-none focus:border-[#1E1E1E] focus:border-opacity-100
                        "
              />
            </div>
            <div className="flex w-full ">
              <div className="flex space-x-2 mr-auto ">
                <button
                  onClick={() => toggleVisibility(!isVisible)}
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
                <button onClick={() => toggleVisibility(!isVisible)} className="bg-[#1736A6] text-white text-sm font-semibold rounded-full py-2 px-4">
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
