"use client";
import { createClient } from "@/utils/supabase/client";
import { FiPaperclip } from "react-icons/fi";
import { BiX } from "react-icons/bi";
import { useEffect, useRef, useState } from "react";
import { Autocomplete, AutocompleteItem } from "@nextui-org/react";
import { useAsyncList } from "@react-stately/data";

export default function CreatePost({ onClose }) {
  const [tags, setTags] = useState([])

  return (
    <form className="no-scrollbar flex flex-col overflow-y-auto overflow-x-hidden rounded-3xl bg-[#161616] p-6 text-white">
        {/* header */}
        <div className="flex flex-row h-10">

            {/* pfp */}
            <span className="rounded-full h-[50px] w-[50px] bg-blue-300"/>

            {/* name + time */}
            <div className="flex flex-col ml-2">
              <div className="flex flex-row items-center">
                  <h1 className="text-lg font-bold">Ayan Nagori</h1>
                  <time className="text-sm text-gray2 ml-2">June 18 2024, at 11:05pm</time>
              </div>

              {/* dropdown menu + tags*/}
              <div className="flex flex-row gap-x-1.5">
                <select required className="bg-primary rounded-xl p-1 px-3 text-sm">
                    <option disabled hidden selected>Type of post</option>
                    <option>Type 1</option>
                    <option>Type 2</option>
                    <option>Type 3</option>
                </select>

                <button type="button" className="bg-blackLighter rounded-xl p-1 px-3 text-sm">+ Add tag</button>  
                <ul className="flex flex-row flex-wrap">
                  {tags.map((tagName) => {
                    return (
                      <li className="bg-blackLighter rounded-xl p-1 px-3 text-sm">{tagName}</li>
                    )
                  })}
                </ul>
              </div>
            </div>
        </div>
        {/* content */}
        <div>
            
        </div>
        {/* footer */}
        <div>
            
        </div>
    </form>
  )
  
}