"use client";
import Link from "next/link";
import Image from "next/image";
import { useVisibility } from "@/app/(main)/ui/statemanagement/VisibilityContext";
import Home from "../../../../../../public/icons/home-homeFilled.svg";
import Globe from "../../../../../../public/icons/home-explore.svg";
import Box from "../../../../../../public/icons/home-workIcon.svg";
import Inbox from "../../../../../../public/icons/home-messagesIcon.svg";
import Bell from "../../../../../../public/icons/home-notificationIcon.svg";

export default function LeftPnlSect1() {
  const { changeVisibility } = useVisibility();

  return (
    <div className={`flex flex-col justify-start items-start space-y-4 `}>
      <div className="w-full text-lg font-medium self-start space-y-4">
        <div className="flex space-x-2 h-max items-center ml-2 ">
          <Image src={Home} width={27} height={"auto"} className="transition-all duration-150 ease-in-out hover:cursor-pointer" />
          <Link href="/home" className="font-bold text-primary">
            Home
          </Link>
        </div>
        <div className="flex space-x-2 h-max items-center ml-2">
          <Image src={Globe} width={27} height={"auto"} className="transition-all duration-150 ease-in-out hover:cursor-pointer" />
          <Link href="">Explore</Link>
        </div>
        <div className="flex space-x-2 h-max items-center ml-2">
          <Image src={Box} width={27} height={"auto"} className="transition-all duration-150 ease-in-out hover:cursor-pointer" />
          <Link href="">Work</Link>
        </div>
        <div className="flex space-x-2 h-max items-center ml-2">
          <Image src={Inbox} width={27} height={"auto"} className="transition-all duration-150 ease-in-out hover:cursor-pointer" />
          <Link href="">Messages</Link>
        </div>
        <div className="flex space-x-2 h-max items-center ml-2">
          <Image src={Bell} width={27} height={"auto"} className="transition-all duration-150 ease-in-out hover:cursor-pointer" />
          <Link href="">Notifications</Link>
        </div>
        <div className="w-full flex text-base pb-5">
          <button className="bg-primary w-full text-white rounded-full p-2" onClick={() => changeVisibility("post")}>
            Create Post
          </button>
        </div>
      </div>
    </div>
  );
}
