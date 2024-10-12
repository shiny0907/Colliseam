"use client";
import Image from "next/image";
import Link from "next/link";

export default function ProjectItem({ isPinned = false, name, title, image }) {
  if (title.length > 10) {
    title = title.slice(0, 10) + "...";
  }
  return (
    <Link href={`/project/${name}`} className="h-12 w-full rounded-full">
      {image !== `'''default.jpg''::text'::text` && (
        <Image
          src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${name}/${image}`}
          alt={`Project Icon for ${title} project`}
          width={100}
          height={100}
          className="size-12 rounded-full border border-blackLight object-cover"
        />
      )}
    </Link>
  );
}
