"use client";
import { useVisibility } from "@/app/(main)/ui/statemanagement/VisibilityContext";
import { FiPaperclip } from "react-icons/fi";
import { BiX } from "react-icons/bi";
import { useEffect, useRef, useState } from "react";
export default function CreatePost() {
  const { changeVisibility } = useVisibility();
  const filesEntry = useRef(null);
  const [files, changeFiles] = useState([]);

  function newFileEntry() {
    const newFilesList = [...files, ...filesEntry.current.files];
    changeFiles(() => newFilesList);
  }

  function deleteFile(name) {
    changeFiles(files.filter((file) => file.name !== name));
  }

  return (
    <div className="fixed w-lvw h-lvh flex items-center justify-center bg-[#00000050] z-50 top-0 left-0">
      <div className="h-11/12 w-full md:w-7/12">
        <div className="flex flex-col items-center justify-center h-full w-full ">
          <div className="flex flex-col items-center bg-white w-4/5 h-3/4 p-4 rounded-3xl">
            <div className="flex justify-start w-full font-bold text-base mb-2">Create Post</div>
            <div className="flex space-x-4 w-full justify-start mb-4">
              <button className="bg-gray text-black text-sm font-semibold rounded-full py-2 px-4">Select Community</button>
              <button className="bg-gray text-black text-sm font-semibold rounded-full py-2 px-4">Type of Post</button>
            </div>
            <div className=" flex flex-col space-y-6 justify-start w-full font-bold text-base mb-4">
              <input type="text" placeholder="Type Here" className="w-full h-10 bg-gray rounded-full p-2 text-black font-normal" />

              <div className="p-2 flex flex-col rounded-3xl bg-gray relative">
                {/* Tool bar */}
                <div className="h-7 p-2 w-full flex flex-row items-center">
                  <label className="cursor-pointer group">
                    <FiPaperclip className="group-hover:text-gray2 text-black text-lg" />
                    <input type="file" multiple ref={filesEntry} className="hidden" onChange={newFileEntry} />
                  </label>
                </div>
                {/* Text area */}
                <textarea
                  name=""
                  id=""
                  cols="30"
                  rows="10"
                  placeholder="Type Here"
                  className="resize-none w-full h-full rounded-3xl p-2 bg-gray text-black font-normal
                    focus:outline-none focus:border-none focus:ring-primary focus:ring-opacity-50                  
                  "
                />
                {/* Current files uploaded */}

                <ul className="w-full flex flex-row flex-wrap gap-1">
                  {files.map((file, fileIndex) => {
                    return (
                      <li key={fileIndex} className="rounded-full bg-gray2 py-1 px-2 flex flex-row">
                        <p className="text-sm font-medium">{file.name}</p>
                        <button onClick={() => deleteFile(file.name)}>
                          <BiX className="ml-1 text-black text-lg" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
            <div className="flex w-full ">
              <div className="flex space-x-2 mr-auto ">
                <button
                  onClick={() => changeVisibility("")}
                  className="text-black text-sm font-semibold rounded-full py-2 px-4
                                border border-black border-opacity-50"
                >
                  Cancel
                </button>
              </div>
              <div className="flex space-x-2 ml-auto ">
                <button
                  className="text-black text-sm font-semibold rounded-full py-2 px-4
                                border border-black border-opacity-50
                            "
                >
                  Save Draft
                </button>
                <button onClick={() => changeVisibility("")} className="bg-primary text-white text-sm font-semibold rounded-full py-2 px-4">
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
