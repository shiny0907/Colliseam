"use client";
import Link from "next/link";
import { useContext } from "react";

import { usePathname, useRouter } from "next/navigation";
// import { GlobalStateContext } from "@/app/(main)/ui/statemanagement/GlobalContext";
import { useGlobalState } from "@/lib/store/zustand/globalcontext";

import { Modal, ModalContent, useDisclosure } from "@heroui/react";

import {
  Home,
  HomeFilled,
  Explore,
  ExploreFilled,
  Project,
  ProjectFilled,
  Messages,
  MessagesFilled,
  Bell,
  BellFilled,
  MagnifyingGlassThin,
  MagnifyingGlassFilled,
} from "./icons";
import { IoGrid, IoGridOutline } from "react-icons/io5";

import CreatePost from "../../functionality/createpost/CreatePost";
import ToolsGrid from "../tools/ToolsGrid";
import { Tooltip } from "@heroui/tooltip";

import { useUnreadNotifications } from "@/hooks/useUnreadNotifications";

export default function LeftPnlSect1() {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { isOpen: isOpen2, onOpen: onOpen2, onOpenChange: onOpenChange2 } = useDisclosure();
  // const { isToggled, toggleState } = useContext(GlobalStateContext);
  const { isToggled, toggleState } = useGlobalState();

  const pathname = usePathname();
  const router = useRouter();

  const unreadCount = useUnreadNotifications();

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
            url: "/projects/quickfind",
            name: "Projects",
            image: <MagnifyingGlassThin />,
            filledImage: <MagnifyingGlassFilled />,
          },
          {
            url: "/messages",
            name: "Messages",
            image: <Messages />,
            filledImage: <MessagesFilled />,
          },
        ].map((linkData) => (
          <Link
            key={linkData.url}
            href={linkData.url}
            className={`flex w-fit cursor-pointer items-center gap-3 rounded-xl p-2.5 font-normal text-white duration-200 ease-in-out ${pathname.includes(linkData.url) && !isToggled ? "bg-[#2b2b2b] hover:bg-[#2b2b2b]" : "hover:bg-blackLight"}`}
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
              <div className="flex size-8 items-center justify-center">
                {pathname.includes(linkData.url) && !isToggled ? linkData.filledImage : linkData.image}
              </div>
            </Tooltip>
          </Link>
        ))}

        {/* Notification Drawer */}
        <button
          onClick={toggleState}
          className={`flex w-fit cursor-pointer items-center gap-3 rounded-xl p-2.5 font-normal text-white duration-200 ease-in-out ${isToggled ? "bg-[#2b2b2b] hover:bg-[#2b2b2b]" : "hover:bg-blackLight"}`}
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
            content={"Notifications"}
          >
            <div className="relative flex size-8 items-center justify-center">
              {isToggled ? <BellFilled className={!isToggled ? "hidden" : ""} /> : <Bell className={isToggled ? "hidden" : ""} />}
              {unreadCount > 0 && (
                <div className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[0.6rem] ring-2 ring-black">
                  <p className="">{unreadCount < 9 ? unreadCount : "9+"}</p>
                </div>
              )}
            </div>
          </Tooltip>
        </button>

        {/* Tools/Navigation */}
        {/* <button
          onClick={onOpen2}
          className={`flex w-fit cursor-pointer items-center gap-3 rounded-xl p-2.5 font-normal text-white duration-200 ease-in-out ${
            isOpen2 ? "bg-[#2b2b2b] hover:bg-[#2b2b2b]" : "hover:bg-blackLight"
          }`}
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
            content={"Tools"}
          >
            <div className="flex size-8 items-center justify-center">
              {isOpen2 ? <IoGrid className={!isOpen2 ? "hidden" : ""} /> : <IoGridOutline className={isOpen2 ? "hidden text-xl" : "text-xl"} />}
            </div>
          </Tooltip>
        </button> */}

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
          <button className="mt-2 rounded-full border border-transparent bg-primary p-2.5 hover:bg-primaryHover" onClick={onOpen}>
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
          isDismissable={false}
          scrollBehavior="inside"
          classNames={{
            backdrop: "bg-black/60 pointer-events-none",
            body: "pointer-events-none",
          }}
        >
          <ModalContent>{(onClose) => <CreatePost closeCreatePost={onClose} />}</ModalContent>
        </Modal>

        <Modal
          isOpen={isOpen2}
          onOpenChange={onOpenChange2}
          size="2xl"
          hideCloseButton
          isDismissable={false}
          scrollBehavior="inside"
          classNames={{
            container: "scrollbar-thin",
            backdrop: "bg-black/60 pointer-events-none",
            body: "pointer-events-none",
          }}
        >
          <ModalContent>{(onClose) => <ToolsGrid onClose={onClose} />}</ModalContent>
        </Modal>
      </div>
    </>
  );
}
