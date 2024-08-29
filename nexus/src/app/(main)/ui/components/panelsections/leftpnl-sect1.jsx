"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useContext } from "react";

import { usePathname } from "next/navigation";
import { GlobalStateContext } from "@/app/(main)/ui/statemanagement/GlobalContext";

import { Modal, ModalContent, useDisclosure } from "@nextui-org/react";
import Notifications from "@/app/(main)/ui/components/Notifications/Notifications";

// import Home from "../../../../../../public/icons/home-home.svg";
// import HomeFilled from "../../../../../../public/icons/home-homeFilled.svg";
// import Globe from "../../../../../../public/icons/home-explore.svg";
// import GlobeFilled from "../../../../../../public/icons/home-exploreFilled.svg";
// import Project from "../../../../../../public/icons/home-Project.svg";
// import ProjectFilled from "../../../../../../public/icons/home-ProjectFilled.svg";
// import Messages from "../../../../../../public/icons/home-messages.svg";
// import Bell from "../../../../../../public/icons/home-bell.svg";
// import BellFilled from "../../../../../../public/icons/home-bellFilled.svg";
import { Home, HomeFilled, Explore, ExploreFilled, Project, ProjectFilled, Messages, MessagesFilled, Bell, BellFilled } from "./icons";
import CreatePost from "../../functionality/createpost/CreatePost";
// import CreatePost from "../../functionality/createpost";

import { Tooltip } from "@nextui-org/tooltip";

export default function LeftPnlSect1() {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { isToggled, toggleState } = useContext(GlobalStateContext);

  const pathname = usePathname();

  const [isOpened, setIsOpened] = useState(true);

  const toggleDrawer = () => {
    setIsOpened((prevState) => !prevState);
  };

  return (
    <>
      <div className={`z-[800] flex flex-col items-center gap-2 px-2.5 text-xl text-white`}>
        {[
          {
            url: "/home",
            name: "Home",
            image: <Home />,
            filledImage: <HomeFilled />,
          },
          {
            url: "/explore",
            name: "Explore",
            image: <Explore />,
            filledImage: <ExploreFilled />,
          },
          {
            url: "/projects",
            name: "Projects",
            image: <Project />,
            filledImage: <ProjectFilled />,
          },
          {
            url: "/messages",
            name: "Messages",
            image: <Messages />,
            filledImage: <MessagesFilled />,
          },
          // {
          //   url: "/notifications",
          //   name: "Notifications",
          //   image: Bell,
          //   filledImage: BellFilled,
          // },
        ].map((linkData) => (
          <Link
            key={linkData.url}
            href={linkData.url}
            className={`flex w-fit cursor-pointer items-center gap-3 rounded-xl p-2.5 font-normal text-white duration-200 ease-in-out ${pathname.includes(linkData.url) ? "bg-blackLight hover:bg-blackLight" : "hover:bg-blackLight/50"}`}
          >
            <Tooltip
              offset={35}
              placement="right"
              showArrow={true}
              classNames={{
                base: [
                  // arrow styles
                  "Tooltip before:border before:border-blackLight before:bg-black before:z-[99]",
                ],
                content: ["py-2 px-4 bg-black shadow-xl", "rounded-lg border border-blackLight p-2.5 text-sm font-semibold text-white"],
              }}
              content={linkData.name}
            >
              <div className="flex size-8 items-center justify-center">{pathname.includes(linkData.url) ? linkData.filledImage : linkData.image}</div>
            </Tooltip>
          </Link>
        ))}

        <Tooltip
          offset={25}
          placement="right"
          showArrow={true}
          classNames={{
            base: [
              // arrow styles
              "Tooltip before:border before:border-blackLight before:bg-black before:z-[99]",
            ],
            content: ["py-2 px-4 bg-black shadow-xl", "rounded-lg border border-blackLight p-2.5 text-sm font-semibold text-white"],
          }}
          content={"Notifications"}
        >
          <button
            className={`flex cursor-pointer items-center gap-3 rounded-xl p-2.5 font-normal text-white duration-200 ease-in-out hover:bg-blackLight`}
            onClick={toggleState}
            // () => setIsOpened(!isOpened)
          >
            <div className="size-8">
              <Bell />
            </div>
          </button>
        </Tooltip>

        <Tooltip
          offset={25}
          placement="right"
          showArrow={true}
          classNames={{
            base: [
              // arrow styles
              "Tooltip before:border before:border-blackLight before:bg-black before:z-[99]",
            ],
            content: ["py-2 px-4 bg-black shadow-xl", "rounded-lg border border-blackLight p-2.5 text-sm font-semibold text-white"],
          }}
          content={"Create Post"}
        >
          <button className="mt-2 rounded-full border border-transparent bg-primary p-2.5 hover:bg-[#2D4FFF]" onClick={onOpen}>
            <svg className="stroke-white" width="29" height="29" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.5 7L17.5 28M28 17.5L7 17.5" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </button>
        </Tooltip>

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
    </>
  );
}
