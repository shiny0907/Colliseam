"use client";
import { useEffect } from "react";
import { BsX } from "react-icons/bs";

export default function gallery({ files , setFiles}: { files: File[], setFiles:Function}) {

  const fileHandler = (name:string) =>{
    setFiles(files.filter((file)=>file.name!=name))
  }

  return (
    <div className="flex flex-row gap-x-2 relative overflow-x-hidden mb-2 hover:overflow-x-auto hover:scrollbar-thin">
      {files.map((file, index) => {
        return (
          <div key={index} className="relative w-fit flex-none mt-3">
            <img
              src={URL.createObjectURL(file)}
              alt={"picture " + { index }}
              className="rounded-2xl h-60 w-auto"
            />
            {/* make bolder icon */}
            <button 
              type="button"
              onClick={()=>fileHandler(file.name)}
              className="absolute top-0 right-0 p-1 bg-[#222222] rounded-full translate-x-1/3 -translate-y-1/3 text-xl">
              <BsX />
            </button>
          </div>
        );
      })}
    </div>
  );
}
