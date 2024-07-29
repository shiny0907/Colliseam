"use client";
import Image from "next/image";
import Link from "next/link";

export default function ProjectItem({ isPinned = false, name, title, image, link, source }) {
  if (title.length > 10) {
    title = title.slice(0, 10) + "...";
  }
  return (
    <Link href={`/project/${name}`} className="w-12 rounded-full">
      {image !== `'''default.jpg''::text'::text` && (
        <Image
          src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${name}/${image}`}
          alt={`Project Icon for ${title} project`}
          width={100}
          height={100}
          className="rounded-full border-none object-cover"
        />
      )}
    </Link>
  );
}
