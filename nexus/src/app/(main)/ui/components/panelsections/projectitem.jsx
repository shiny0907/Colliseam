"use client";
import Image from "next/image";
import Link from "next/link";
import { MdPushPin } from "react-icons/md";

export default function ProjectItem({ isPinned = false, title, image, link, source }) {
  return (
    <button className="flex items-center gap-3 hover:bg-blackLight px-3 py-2 rounded-full duration-300">
      <div className="flex rounded-full w-10 h-10 bg-blackLight shimmer">
        {/* <Image src={image} alt="" width={100} height={'auto'} className="object-cover rounded-full border-none" /> */}
      </div>
      <div className="flex items-center justify-between flex-1">
        <h1>{title}</h1>
        {isPinned && <MdPushPin className="text-lg" />}
      </div>
    </button>
  );
}
