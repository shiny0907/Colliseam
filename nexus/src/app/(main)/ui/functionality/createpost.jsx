"use client";
import { useVisibility } from "@/app/(main)/ui/statemanagement/VisibilityContext";
import { createClient } from "@/utils/supabase/client";
import { FiPaperclip } from "react-icons/fi";
import { BiX } from "react-icons/bi";
import { useEffect, useRef, useState } from "react";
export default function CreatePost() {
  const { changeVisibility } = useVisibility();
  const filesEntry = useRef(null);
  const [files, changeFiles] = useState([]);

  const supabase = createClient();

  function newFileEntry() {
    const newFilesList = [...files, ...filesEntry.current.files];
    changeFiles(() => newFilesList);
  }

  function deleteFile(name) {
    changeFiles(files.filter((file) => file.name !== name));
  }

  useEffect(() => {
    return () => {
      changeFiles([]);
    };
  }, []);

  async function post() {
    const postContent = document.querySelector("textarea").value;
    const postTitle = document.querySelector("input").value;
    const postFiles = files;

    const { data: createPostData, error: createPostError } = await supabase
      .from("posts")
      .insert([
        {
          title: postTitle,
          content: postContent,
        },
      ])
      .select();

    if (createPostError) {
      console.error("Error creating post: ", createPostError.message);
      return;
    }

    if (postFiles.length > 0) {
      for (let file of postFiles) {
        const { data: fileData, error: fileError } = await supabase.storage.from("posts").upload(`${createPostData.id}/${file.name}`, file);

        if (fileError) {
          console.error("Error uploading file: ", fileError.message);
          return;
        }
      }
    }

    const { error } = await supabase.rpc("toggle_post_vote", {
      post_id: createPostData.id,
      is_upvote: true,
    });

    if (error) {
      console.error("Error upvoting post: ", error.message);
      return;
    }

    changeVisibility("");
  }

  return (
    <div className="fixed left-0 top-0 z-50 flex h-lvh w-lvw items-center justify-center bg-[#00000050]">
      <div className="h-11/12 w-full md:w-7/12">
        <div className="flex h-full w-full flex-col items-center justify-center">
          <div className="flex h-3/4 w-4/5 flex-col items-center rounded-3xl bg-blackLight p-4">
            <div className="mb-2 flex w-full justify-start text-base font-bold text-white">Create Post</div>
            <div className="mb-4 flex w-full justify-start space-x-4">
              <button className="rounded-full bg-blackLighter px-4 py-2 text-sm font-semibold text-white">Select Community</button>
              <button className="rounded-full bg-blackLighter px-4 py-2 text-sm font-semibold text-white">Type of Post</button>
            </div>
            <div className="mb-4 flex w-full flex-col justify-start space-y-6 text-base font-bold">
              <input type="text" placeholder="Type Here" className="h-10 w-full rounded-full bg-[#333] p-2 pl-4 font-normal text-white" />

              <div className="relative flex flex-col rounded-3xl bg-[#333] p-2">
                {/* Tool bar */}
                <div className="flex h-7 w-full flex-row items-center p-2 pt-4">
                  <label className="group cursor-pointer">
                    <FiPaperclip className="text-lg text-gray2 group-hover:text-white" />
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
                  className="scrollbar-none h-full w-full resize-none rounded-3xl bg-[#333] p-2 font-normal text-white focus:border-none focus:outline-none focus:ring-primary focus:ring-opacity-50"
                />
                {/* Current files uploaded */}

                <ul className="flex w-full flex-row flex-wrap gap-1">
                  {files.map((file, fileIndex) => {
                    return (
                      <li key={fileIndex} className="flex flex-row rounded-full bg-gray2 px-2 py-1">
                        <p className="text-sm font-medium">{file.name}</p>
                        <button onClick={() => deleteFile(file.name)}>
                          <BiX className="ml-1 text-lg text-black" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
            <div className="flex w-full">
              <div className="mr-auto flex space-x-2">
                <button onClick={() => changeVisibility("")} className="rounded-full bg-blackLighter px-4 py-2 text-sm font-semibold text-white">
                  Cancel
                </button>
              </div>
              <div className="ml-auto flex space-x-2">
                <button className="rounded-full bg-[#333] px-4 py-2 text-sm font-semibold text-white opacity-50">Save Draft</button>
                <button onClick={() => post()} className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white">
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
