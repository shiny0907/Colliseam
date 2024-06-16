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
    <div className={`flex flex-col gap-3 text-xl font-semibold`}>
      <Link href="/home" className="text-primary w-min flex gap-3 items-center duration-200 ease-in-out cursor-pointer">
        <GoHomeFill className="text-3xl" />
        <h1>Home</h1>
      </Link>

      <Link href="" className="w-min flex gap-3 items-center duration-200 ease-in-out cursor-pointer">
        <MdOutlineTravelExplore className="text-3xl" />
        <h1>Explore</h1>
      </Link>

      <Link href="" className="w-min flex gap-3 items-center duration-200 ease-in-out cursor-pointer">
        <RiArchive2Fill className="text-3xl" />
        <h1>Projects</h1>
      </Link>

      <button className="button my-2 text-base rounded-full bg-primary" onClick={() => changeVisibility("post")}>
        Create Post
      </button>
    </div>
  );
}
