"use client";
import Link from "next/link";
import Image from "next/image";

import { useVisibility } from "@/app/(main)/ui/statemanagement/VisibilityContext";
import Home from "../../../../../../public/icons/home-homeFilled.svg";
import Globe from "../../../../../../public/icons/home-explore.svg";
import Task from "../../../../../../public/icons/home-workIcon.svg";

export default function LeftPnlSect1() {
  const { changeVisibility } = useVisibility();

  return (
    <div className={`flex flex-col space-y-2 text-xl`}>
      <Link href="/home" className="font-bold w-auto flex gap-3 items-center duration-200 ease-in-out cursor-pointer hover:bg-blackLight px-3 py-2 rounded-full">
        <Image className="size-8" src={Home} alt="Navigation Link" />
        {/* <GoHomeFill className="text-3xl" /> */}
        <h1>Home</h1>
      </Link>

      <Link href="/projects/explore" className="w-auto flex gap-3 items-center duration-200 ease-in-out cursor-pointer hover:bg-blackLight px-3 py-2 rounded-full">
        <Image className="size-8" src={Globe} alt="Navigation Link" />
        {/* <MdOutlineTravelExplore className="text-3xl" /> */}
        <h1>Explore</h1>
      </Link>

      <Link href="/projects" className="w-auto flex gap-3 items-center duration-200 ease-in-out cursor-pointer hover:bg-blackLight px-3 py-2 rounded-full">
        <Image className="size-8" src={Task} alt="Navigation Link" />
        {/* <RiArchive2Fill className="text-3xl" /> */}
        <h1>Projects</h1>
      </Link>

      <button className="py-2.5 dx-4 mb-5 text-base rounded-full bg-primary font-bold" onClick={() => changeVisibility("post")}>
        Create Post
      </button>
    </div>
  );
}
