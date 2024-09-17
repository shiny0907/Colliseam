"use client";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useRef, useState, useReducer } from "react";
import { AreaContext, TagsContext } from "./Contexts";
import Header from "./Header";
import WritingArea from "./WritingArea";
import { v4 as uuidv4 } from "uuid";
import type { Area, AreaContextValue, HeaderData, PostEntries, TagsContextValue } from "./types";

export default function createPost({ onClose }: { onClose: Function }) {
  const [profilePicture, setProfilePicture] = useState<string>("");
  const [postTags, setPostTags] = useState<string[]>([]);
  const [postType, setPostType] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [submitable, setSubmitable] = useState<boolean>(false);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const initialId = uuidv4();

  const typesData = ["Critique Help", "Discussion", "General", "Tips & Tricks", "Meme", "News", "Poll", "Question", "Update"];

  // maye fix the any: need to remove the "?"
  function areaReducer(state: Area[], action: any): Area[] {
    switch (action.type) {
      case "UPDATE_TEXT":
        return state.map((item: Area) => {
          if (item.id === action.id) {
            return {
              id: item.id,
              content: item.content,
              // type + undefined
              text: action.text,
              rawtext: action.rawtext,
              files: item.files,
            };
          } else {
            return item;
          }
        });
      case "UPDATE_FILES":
        return state.map((item: Area) => {
          if (item.id === action.id) {
            return {
              id: item.id,
              content: item.content,
              text: item.text,
              rawtext: item.rawtext,
              files: action.files,
            };
          } else {
            return item;
          }
        });
      case "ADD_AREA":
        const id = uuidv4();
        const area: Area = {
          id: id,
          content: <WritingArea id={id} />,
          text: null,
          rawtext: "",
          files: [],
        };
        return [...state, area];

      case "DELETE_NEXT_AREA":
        const AreaIndex = state.findIndex((item: Area) => item.id === action.id);
        const newState = state.filter((_, index: number) => index != AreaIndex + 1);
        return newState;
    }
    throw new Error("Unknown action: " + action.type);
  }

  const [areas, areaDispatch] = useReducer(areaReducer, [
    {
      id: initialId,
      content: <WritingArea id={initialId} />,
      text: null,
      rawtext:"",
      files: [],
    },
  ]);

  const areaContextValue: AreaContextValue = {
    areaDispatch: areaDispatch,
    areas: areas,
  };

  const tagsContextValue: TagsContextValue = {
    postTags: postTags,
    setPostTags: setPostTags,
  };

  const headerData: HeaderData = {
    username: username,
    time: "",
    profilePicture: profilePicture,
    postTypes: typesData,
    postType: postType,
    setPostType: setPostType,
  };

  function verifyData(): Boolean {
    //TODO: return more detailed issue
    if (postTags.length > 10) {
      setSubmitable(false);
      return false;
    }

    if (postType === "") {
      setSubmitable(false);
      return false;
    }

    setSubmitable(true);
    return true;
  }

  useEffect(() => {
    verifyData();
  }, [postTags, postType]);

  function fetchEntries(): PostEntries {
    // future update: more precise type than object[] rich and raw 
    let richContent: Object[] = [];
    let rawContent: string[] = [];
    let files: File[] = [];
    areas.forEach((area) => {
      richContent.push({ type: "text", content: area.text });
      rawContent.push(area.rawtext)
      if (area.files.length > 0) {
        const areaFilesNames = area.files.map((file) => file.name);
        richContent.push({ type: "files", content: areaFilesNames });
        files = files.concat(area.files);
      }
    });
    return {
      title: titleRef.current?.value ?? null,
      type: postType,
      tags: postTags,
      files: files,
      richContent: richContent,
      rawContent: rawContent.toString()
    };
  }

  async function submitPost() {
    const supabase = createClient();
    const post = fetchEntries();

    // Inserting the data in supa without using the pl/pgsql function
    // feel free to change this later on if necessary
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data:postId, error:postError } = await supabase.rpc("write_new_post", {
        title: post.title,
        type: post.type,
        // rawcontent: post.rawContent,
        content: post.richContent,
        tags: post.tags,
        images: post.files.map((file) => file.name),
      });

      if (postError) {
        throw new Error("Could not post: " + postError.message);
      }
      
      // Integrate this in the rpc 
      const {error:contentErorr} = await supabase
        .from("posts")
        .update({content:post.rawContent})
        .eq("id", postId)

      if (post.files.length > 0) {
        for (let file of post.files) {
          console.log(file.name);
          const { error } = await supabase.storage.from("posts").upload(`${postId}/${file.name}`, file);
          if (error) {
            console.error("Could not store file" + error.message);
          }
        }
      }
      onClose();
    }
  }

  async function fetchProfileData() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const userId = user.id;
      const { data: profile, error } = await supabase.from("profiles").select("username, avatar_url").eq("id", userId).single();
      if (!error) {
        const {
          data: { publicUrl },
        } = await supabase.storage.from("avatars").getPublicUrl(profile.avatar_url);
        setProfilePicture(publicUrl);
        setUsername(profile.username);
      }
    }
  }

  useEffect(() => {
    fetchProfileData();
  }, []);

  return (
    <form className="no-scrollbar flex w-full flex-col overflow-x-hidden rounded-2xl border border-white/10 bg-black p-5 text-white">
      <TagsContext.Provider value={tagsContextValue}>
        <Header {...headerData} />
      </TagsContext.Provider>
      <div className="flex flex-col font-normal gap-y-2 pt-5">
        <textarea
          rows={1}
          ref={titleRef}
          placeholder="Title"
          className="resize-none bg-transparent font-semibold text-base text-white outline-0 placeholder:text-white/50"
        />
        <AreaContext.Provider value={areaContextValue}>
          {areas?.map((area: any, index: number) => {
            return <div key={index}>{area.content}</div>;
          })}
        </AreaContext.Provider>
      </div>
      <div className="mt-5 flex flex-row justify-between">
        <button type="button" onClick={() => onClose()} className="rounded-full bg-blackLight text-sm font-bold px-4 py-2 hover:bg-white hover:text-black">
          Cancel
        </button>
        <button
          type="button"
          disabled={!submitable}
          onClick={() => submitPost()}
          className={"rounded-full text-sm font-bold px-4 py-2 " + (submitable ? "bg-primary" : "bg-primary/50")}
        >
          Post
        </button>
      </div>
    </form>
  );
}
