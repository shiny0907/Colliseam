"use client";
// import { createClient } from "@/utils/supabase/client";
import { FiPaperclip } from "react-icons/fi";
import { BiX } from "react-icons/bi";
import { useEffect, useRef, useState, useReducer } from "react";
import { areaContext } from "./Contexts";
import { tagsData, typesData } from "./data";
import Header from "./Header";
import WritingArea from "./WritingArea";

import { v4 as uuidv4 } from "uuid";

export default function newPost() {
  const [tags, setTags] = useState([]);
  const [postType, setPostType] = useState("");

  const reducer = (state: any, action: any) => {
    switch (action.type) {
      // on file addition
      case "UPDATE_TEXT":
        return state.map((item: any) => {
          if (item.id === action.id) {
            return {
              id: item.id,
              content: item.content,
              text: action.text,
              files: item.files,
            };
          } else {
            return item;
          }
        });
      case "UPDATE_FILES":
        return state.map((item) => {
          if (item.id === action.id) {
            return {
              id: item.id,
              content: item.content,
              text: item.text,
              files: action.files,
            };
          } else {
            return item;
          }
        });
      case "ADD_AREA":
        const id = uuidv4();
        const content = <WritingArea id={id} />;
        const text = "";
        const files = [];
        return [...state, { id: id, content: content, text: text }];

      // on files deletion
      case "DELETE_NEXT_AREA":
        const AreaId = action.id;
        const AreaIndex = state.findIndex((item: any) => item.id === AreaId);
        const newlist = state.filter(
          (_: any, index: number) => index != AreaIndex + 1
        );
        console.log(newlist, "newlissttt!!");
        return newlist;
    }
  };

  const initialId = uuidv4();

  const initialArea = {
    id: initialId,
    content: <WritingArea id={initialId} />,
    text: "",
  };

  const [areas, dispatch] = useReducer(reducer, [initialArea]);
  const edited = true;

  const data = {
    username: "Navaan Sanhu",
    tags: tags,
    time: "June 18 2024, at 11:05pm",
    profilePicture: "",
    allTags: tagsData,
    setTags: setTags,
    postTypes: typesData,
    postType: postType,
    setPostType: setPostType,
  };

  useEffect(() => {
    
  }, [areas]);

  const fetchFormData = () => {};

  return (
    <form className="no-scrollbar w-full flex flex-col overflow-x-hidden rounded-3xl bg-[#111111] p-5 text-white border border-white/10">
      {/* header */}
      <Header {...data} />
      {/* content */}
      <div className="flex flex-col pt-7 gap-y-2">
        {/* title */}
        <textarea
          rows={1}
          placeholder="Title"
          className="bg-transparent outline-0 text-white placeholder:text-white/50 font-semibold text-lg resize-none"
        />
        {/* body */}
        <areaContext.Provider value={{ dispatch: dispatch, state: areas }}>
          {areas?.map((area: any, index: number) => {
            return <div key={index}>{area.content}</div>;
          })}
        </areaContext.Provider>
      </div>
      {/* footer */}
      {/* fix me later: edited always on */}
      {edited && (
        <div className="flex flex-row justify-between mt-4">
          <button type="button" className="py-2 px-4 rounded-full bg-[#222222]">
            Cancel
          </button>
          <button type="submit" className="py-2 px-4 rounded-full bg-[#2746E6]">
            Post
          </button>
        </div>
      )}
    </form>
  );
}
