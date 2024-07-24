"use client";
import Image from "next/image";
import Link from "next/link";
import { MdPushPin } from "react-icons/md";

export default function ProjectItem({ isPinned = false, name, title, image, link, source }) {
  if( title.length > 10){
    title = title.slice(0, 10) + '...'
  }
  return (
    <Link href={`/projects/${name}`} className="flex items-center gap-3 hover:bg-blackLight px-3 py-2 rounded-full duration-300">
      <div className="flex rounded-full w-10 h-10 bg-blackLight shimmer">
        {image !== `'''default.jpg''::text'::text` &&
            <Image 
            src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${name}/${image}`}
            alt="" width={100} height={'auto'} className="object-cover rounded-full border-none" />
        }
      </div>
      <div className="flex items-center justify-between flex-1">
        <h1>{title}</h1>
        {isPinned && <MdPushPin className="text-lg" />}
      </div>
    </Link>
  );
}
