"use client";
import Link from "next/link";
import { useVisibility } from "@/app/(main)/ui/statemanagement/VisibilityContext";

import Home from "../../../../../../public/icons/home-homeFilled.svg";
import Globe from "../../../../../../public/icons/home-explore.svg";
import Box from "../../../../../../public/icons/home-workIcon.svg";

import { GoHomeFill } from "react-icons/go";
import { MdOutlineTravelExplore } from "react-icons/md";
import { RiArchive2Fill } from "react-icons/ri";

export default function LeftPnlSect1() {
  const { changeVisibility } = useVisibility();

  return (
    <div className={`flex flex-col gap-5 text-[1.35rem]`}>
      <Link href="/home" className="text-primary font-bold w-min flex gap-3 items-center duration-200 ease-in-out cursor-pointer">
        <GoHomeFill className="text-4xl" />
        <h1>Home</h1>
      </Link>

      <Link href="" className="w-min flex gap-3 items-center duration-200 ease-in-out cursor-pointer">
        <MdOutlineTravelExplore className="text-4xl" />
        <h1>Explore</h1>
      </Link>

      <Link href="" className="w-min flex gap-3 items-center duration-200 ease-in-out cursor-pointer">
        <RiArchive2Fill className="text-4xl" />
        <h1>Projects</h1>
      </Link>

      <button className="py-2.5 dx-4 mb-4 text-base rounded-full bg-primary font-bold" onClick={() => changeVisibility("post")}>
        Create Post
      </button>
    </div>
  );
}
