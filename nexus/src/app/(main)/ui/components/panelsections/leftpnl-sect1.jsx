"use client";
import Link from "next/link";
import Image from "next/image";

import { usePathname } from "next/navigation";
import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";
import Home from "../../../../../../public/icons/home-home.svg";
import HomeFilled from "../../../../../../public/icons/home-homeFilled.svg";
import Globe from "../../../../../../public/icons/home-explore.svg";
import GlobeFilled from "../../../../../../public/icons/home-exploreFilled.svg";
import Task from "../../../../../../public/icons/home-workIcon.svg";
import Inbox from "../../../../../../public/icons/home-inbox.svg";
import Notifications from "../../../../../../public/icons/home-bell.svg";
import CreatePost from "../../functionality/createpost";

export default function LeftPnlSect1() {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const pathname = usePathname();

  return (
    <div className={`flex flex-col gap-2 text-xl`}>
      {[
        { url: "/home", name: "Home", image: Home, filledImage: HomeFilled },
        { url: "/explore", name: "Explore", image: Globe, filledImage: GlobeFilled },
        { url: "/projects", name: "Projects", image: Task, filledImage: Task },
        { url: "/messages", name: "Messages", image: Inbox, filledImage: Inbox },
        { url: "/notifications", name: "Notifications", image: Notifications, filledImage: Notifications },
      ].map((linkData) => (
        <Link
          key={linkData.url}
          href={linkData.url}
          className="flex w-auto cursor-pointer items-center gap-3 rounded-full px-3 py-2 font-normal text-white duration-200 ease-in-out hover:bg-blackLight"
        >
          <Image
            className="size-8 text-white"
            src={pathname.includes(linkData.url) ? linkData.filledImage : linkData.image}
            alt={`Navigation Link ${linkData.name}`}
          />
          <h1 className={pathname.includes(linkData.url) ? "font-bold" : ""}>{linkData.name}</h1>
        </Link>
      ))}

      <button className="mb-5 mt-2 rounded-full bg-primary py-2.5 text-base font-bold hover:bg-[#2D4FFF]" onClick={onOpen}>
        Create Post
      </button>
      <Modal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        size="2xl"
        hideCloseButton
        scrollBehavior="inside"
        classNames={{
          backdrop: "bg-black/60",
        }}
      >
        <ModalContent>{(onClose) => <CreatePost onClose={onClose} />}</ModalContent>
      </Modal>
    </div>
  );
}

{
  /* <Link
      href="/home"
      className="flex w-auto cursor-pointer items-center gap-3 rounded-full px-3 py-2 font-bold duration-200 ease-in-out hover:bg-blackLight"
    >
      <Image className="size-8" src={Home} alt="Navigation Link" />
      <h1>Home</h1>
    </Link>

    <Link
      href="/projects/explore"
      className="flex w-auto cursor-pointer items-center gap-3 rounded-full px-3 py-2 duration-200 ease-in-out hover:bg-blackLight"
    >
      <Image className="size-8" src={Globe} alt="Navigation Link" />
      <h1>Explore</h1>
    </Link>

    <Link
      href="/projects"
      className="flex w-auto cursor-pointer items-center gap-3 rounded-full px-3 py-2 duration-200 ease-in-out hover:bg-blackLight"
    >
      <Image className="size-8" src={Task} alt="Navigation Link" />
      <h1>Projects</h1>
    </Link> */
}
