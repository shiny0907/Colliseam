"use client";
import Image from "next/image";
import Link from "next/link";
import Default from "../../../../../public/images/default-jobs.jpg";
import TimeAgo from "react-timeago";

export default function ProjectItem({ title, description, image, link, source, date }) {
  return (
    <Link className="mr-1.5 flex items-center gap-4 rounded-2xl px-3 py-4 hover:bg-blackLight" href={link}>
      <div className="flex h-[4rem] w-[4rem] shrink-0 rounded-full bg-blackLight">
        <Image src={image || Default} alt="" width={100} height={"auto"} className="rounded-full border-none object-cover" />
      </div>

      <div className="flex flex-col">
        <h1 className={`text-base font-semibold leading-tight`}>{title}</h1>
        <p className={`text-xs opacity-75`} suppressHydrationWarning>
          {description}
          <br />
          <TimeAgo className={`text-xs`} date={date} />
          {}
        </p>
      </div>
    </Link>
  );
}
