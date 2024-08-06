"use client";
import Image from "next/image";
import Link from "next/link";
import TimeAgo from "react-timeago";

export default function TrendItem({ title, description, image, link, source, date, upvotes, comments }) {
  return (
    <Link className="mr-1.5 flex items-center justify-between rounded-2xl px-3 py-4 hover:bg-blackLight" href={link}>
      <div className="flex w-10/12 flex-col pr-4">
        <div className="flex w-full items-center gap-2">
          <p className={`text-sm font-medium opacity-75`}>{title}</p>
          {/* <TimeAgo date={date} className="text-xs opacity-75" /> */}
        </div>
        <h1 className={`text-base font-semibold`}>{description}</h1>
        <div className="flex gap-2 font-medium text-xs">
          <p className="opacity-75">{upvotes} Upvotes</p>
          <p className="opacity-75"> • </p>
          <p className="opacity-75">{comments} Comments</p>
        </div>
      </div>
      {image && (
        <div className="shimmer flex h-[3.5rem] w-[4.75rem] rounded-xl bg-blackLight">
          {image && <Image src={image} alt="" fill className="object-cover" />}
        </div>
      )}
    </Link>
  );
}
