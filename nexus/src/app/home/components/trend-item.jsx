"use client";
import Image from "next/image";
import Link from "next/link";

export default function TrendItem({ title, description, image, link, source, date }) {
  return (
    <div className="flex w-full h-1/3">
      <div className="w-full h-full flex flex-row items-center space-x-4">
        <div className="flex flex-col w-3/4">
          <h1 className={`text-lg font-semibold`}>{title}</h1>
          <p className={`font-medium text-xs`}>{description}</p>
        </div>
        <div className="shimmer flex rounded-xl w-[4.75rem] h-[3.5rem] bg-[#D9D9D9] shrink-0 ">
          <Image src={image} alt="" width={100} className="object-contain rounded-2xl border-none" />
        </div>
      </div>
    </div>
  );
}
