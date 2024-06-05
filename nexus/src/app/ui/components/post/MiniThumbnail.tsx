"use client";
import type { StaticImport } from "next/dist/shared/lib/get-img-props";
import { MdPhotoLibrary } from "react-icons/md";
import { IconContext } from "react-icons";
import Image from "next/image";

export default function MiniThumbnail({ image, length }: { image: string | StaticImport ; length: number }) {
  const iconStyle = {
    className: "text-lg",
  };
  return (
    <>
      {/* <img src={image} alt="..." className="rounded-xl object-cover h-full w-full" /> */}
      <div className="relative h-full w-full">
        <Image
          fill
          src={image}
          alt="..."
          className="rounded-xl"
        /> 
      </div>
      {length > 1 && (
        <div className="py-1 px-2 bg-[#000000]/80 rounded-xl flex flex-row absolute bottom-1 right-1 text-white">
          <p className="mr-1 text-sm">{length}</p>
          <IconContext.Provider value={iconStyle}>
            <MdPhotoLibrary />
          </IconContext.Provider>
        </div>
      )}
    </>
  );
}
