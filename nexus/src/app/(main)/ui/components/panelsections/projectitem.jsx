"use client";
import Image from "next/image";
import Link from "next/link";
import { MdPushPin } from "react-icons/md";

export default function ProjectItem({ isPinned = false, name, title, image, link, source }) {
  if (title.length > 10) {
    title = title.slice(0, 10) + "...";
  }
  return (
    <Link href={`/project/${name}`} className="flex items-center gap-3 rounded-full px-3 py-2 duration-300 hover:bg-blackLight">
      <div className="shimmer flex h-10 w-10 rounded-full bg-blackLight">
        {image !== `'''default.jpg''::text'::text` && (
          <Image
            src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${name}/${image}`}
            alt=""
            width={100}
            height={100}
            className="rounded-full border-none object-cover"
          />
        )}
      </div>
      <div className="flex flex-1 items-center justify-between">
        <h1>{title}</h1>
        {isPinned && <MdPushPin className="text-lg" />}
      </div>
    </Link>
  );
}
