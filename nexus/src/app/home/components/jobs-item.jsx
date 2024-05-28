"use client";
import Image from "next/image";
import Link from "next/link";

export default function JobsItem({ title, description, image, link, source, date }) {
  return (
    <div className="flex w-full h-1/3">
      <div className="w-full h-full flex flex-row items-center space-x-8">
        <div className="flex rounded-full w-[4rem] h-[4rem] bg-[#D9D9D9] shrink-0 -mr-4">
          <Image src={image} alt="" width={100} height={"auto"} className="object-cover rounded-full border-none" />
        </div>
        <div className="flex flex-col">
          <h1 className={`text-lg font-semibold`}>{title}</h1>
          <p className={` text-xs font-medium`}>
            {" "}
            {description}
            <br />
            Posted - {date}
          </p>
        </div>
      </div>
    </div>
  );
}
