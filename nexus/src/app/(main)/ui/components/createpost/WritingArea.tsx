"use client";
import { EditorContent } from "@tiptap/react";
import ImageAdd from "./icons/image-add.svg"
import Gallery from "./Gallery";
import { areaContext } from "./Contexts";
import { useEffect, useState, useContext } from "react";

import { useEditor } from "@tiptap/react";
import Document from "@tiptap/extension-document";
import Paragraph from "@tiptap/extension-paragraph";
import Text from "@tiptap/extension-text";
import Bold from "@tiptap/extension-bold";
import Code from "@tiptap/extension-code";
import Link from "@tiptap/extension-link";
import Italic from "@tiptap/extension-italic";
import Strike from "@tiptap/extension-strike";
import Underline from "@tiptap/extension-underline";
import Placeholder from "@tiptap/extension-placeholder";
import ToolBar from "./ToolBar";

const EXTENSIONS = [
  Document,
  Paragraph,
  Text,
  Bold,
  Code,
  Link,
  Italic,
  Strike,
  Placeholder,
  Underline,
];

export default function writingArea({ id }: { id: number }) {
  const { dispatch, state } = useContext(areaContext);
 
  const editor = useEditor({
    extensions: EXTENSIONS,
    editorProps: {
      attributes: {
        class:
          "bg-transparent outline-0 text-white placeholder:text-white/50 resize-none",
      },
    },
    onUpdate({ editor }) {
      console.log(editor.getHTML(), "html")
      console.log(editor.getJSON(), "json")
      console.log(editor.getText(), "text")

      dispatch({ type: "UPDATE_TEXT", id: id, text: editor.getHTML() });
    },
  });

  const [files, setFiles] = useState<File[]>([]);

  // fix type here
  const fileHandler = (e: any) => {
    const newFiles: File[] = Object.values(e.currentTarget.files);
    setFiles([...files, ...newFiles]);
    e.currentTarget.value = "";
  };

  useEffect(() => {
    if (files.length > 0) {
      if (state.at(-1).id === id) {
        dispatch({ type: "ADD_AREA", id: id });
      }
    }
    if (files.length == 0) {
      const AreaId = id; 
      const AreaIndex = state.findIndex((item: any) => item.id === AreaId);
      if (AreaIndex + 1 != state.length) {
        const incomingText = state[AreaIndex + 1].text;
        editor?.commands.insertContent(incomingText)
        dispatch({ type: "DELETE_NEXT_AREA", id:id  });
      }
    }
    dispatch({type:"UPDATE_FILES", id:id, files:files})

  }, [files]);

  return (
    <div className="flex flex-col gap-y-3">
      {/* TODO: add focus here instead of empty*/}
      {(!editor?.isEmpty) && <ToolBar editor={editor}/>}
      <EditorContent editor={editor} />
      {files.length > 0 && <Gallery files={files} setFiles={setFiles} />}
      <label className="flex flex-row items-center gap-x-2 w-32 cursor-pointer">
        <ImageAdd className="size-6"/>
        <p className="text-sm font-semibold">{files.length ? "Add more" : "Add"}</p>
        <input type="file" className="hidden" onChange={fileHandler} multiple />
      </label>
    </div>
  );
}
