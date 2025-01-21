"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { FaArrowLeft } from "react-icons/fa6";
import { HiDotsHorizontal } from "react-icons/hi";
import { BiChevronDown } from "react-icons/bi";
import { Modal, ModalContent, useDisclosure, Dropdown, DropdownMenu, DropdownTrigger, DropdownItem, Skeleton } from "@nextui-org/react";
import CreateChannelModal from "./functions/createChannel";
import { useNavigation } from "@/lib/store/navigation";

export default function ProjectLeftPanelClient({ projectInfo, channelsInfo, staticLinks, icons, discussionsInfo, loaded = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [categoryChosen, setCategoryChosen] = useState("");
  const [isLoaded, setIsLoaded] = useState(loaded);
  const { setCategoryID, setChannelID, setChannelUUID, clearNavigation } = useNavigation();

  // Group channels by category
  const channelsByCategory = {};
  channelsInfo?.forEach((channel) => {
    const categoryName = channel.project_categories?.category_name;
    if (!channelsByCategory[categoryName]) {
      channelsByCategory[categoryName] = [];
    }
    channelsByCategory[categoryName].push(channel);
  });

  let segments = pathname.split("/") || [];
  let currentTabRoute = segments[segments.length - 1].replace(/%20/g, " ");
  // console.log("Current Tab Route", currentTabRoute)

  function openCreateChannelModal({ chosenCategory }) {
    setCategoryChosen(chosenCategory);
    onOpen();
  }

  function updateLastPressed() {
    const projectStorage = JSON.parse(localStorage.getItem("projectStorage")) || {};
    // console.log("LocalStorage:", projectStorage);
    if (!projectStorage[projectInfo?.name]) {
      projectStorage[projectInfo?.name] = { currentRoute: pathname };
    } else {
      // projectStorage[projectInfo?.name].lastPressed[category] = currentTabRoute;
      projectStorage[projectInfo?.name].currentRoute = pathname;
    }
    localStorage.setItem("projectStorage", JSON.stringify(projectStorage));
  }

  useEffect(() => {
    updateLastPressed();
  }, []);

  useEffect(() => {
    // Clear navigation state only when route changes (not on page refresh)
    return () => {
      if (window.location.pathname !== router.asPath) {
        clearNavigation();
      }
    };
  }, [router.asPath, clearNavigation]);

  return (
    <>
      <aside className="sticky top-0 z-0 flex h-screen w-72 flex-shrink-0 flex-col justify-between border-r border-r-blackLight bg-black text-white">
        <div>
          <div className="flex items-center justify-between border-b border-blackLight px-5 py-3 text-xl font-bold">
            <Skeleton isLoaded={isLoaded} className={`${!isLoaded && `animate-pulse`} rounded-full bg-blackLight`}>
              <h2>{projectInfo?.name}</h2>
            </Skeleton>

            <Dropdown
              placement="bottom-end"
              shouldBlockScroll={false}
              classNames={{
                content: "p-0",
              }}
              offset={0}
            >
              <DropdownTrigger>
                <button className="flex translate-x-2 items-center justify-center rounded-full p-2.5 text-2xl font-semibold text-white hover:bg-blackLight">
                  <HiDotsHorizontal />
                </button>
              </DropdownTrigger>
              <DropdownMenu
                itemClasses={{
                  base: "rounded-lg hover:bg-blackLight text-white",
                  title: "text-sm font-semibold flex gap-1.5 items-center",
                }}
                classNames={{
                  base: "p-0",
                  list: "bg-black border border-blackLight rounded-xl overflow-hidden p-2",
                }}
              >
                <DropdownItem className="text-white" textValue="Contact Owner">
                  <Link href={``} className="flex w-full items-center space-x-2">
                    <p className="mr-4">Contact Owner</p>
                  </Link>
                </DropdownItem>

                <DropdownItem className="text-white" textValue="Settings">
                  <Link href={`/project/${projectInfo?.name}/settings`} className="flex w-full items-center space-x-2">
                    <p className="mr-4">Settings</p>
                  </Link>
                </DropdownItem>

                <DropdownItem className="text-danger" textValue="Report">
                  Report Project
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>

          <div className="flex flex-col gap-1 border-b border-blackLight py-2.5">
            <Skeleton isLoaded={isLoaded} className={`${!isLoaded && `visible animate-pulse`} hidden rounded-lg bg-blackLight`}>
              <Skeleton className={`${!isLoaded && `animate-pulse`} mx-2.5 flex items-center gap-2 rounded-lg bg-blackLight p-2.5`} />
              <Skeleton className={`${!isLoaded && `animate-pulse`} mx-2.5 flex items-center gap-2 rounded-lg bg-blackLight p-2.5`} />
              <Skeleton className={`${!isLoaded && `animate-pulse`} mx-2.5 flex items-center gap-2 rounded-lg bg-blackLight p-2.5`} />
            </Skeleton>
            <Skeleton isLoaded={isLoaded} className={`${!isLoaded && `animate-pulse`} rounded-lg bg-blackLight`}>
              {staticLinks.map(({ name, url, icon }) => (
                <Link
                  key={name}
                  // () => updateLastPressed(name)}
                  href={`/project/${projectInfo?.name}/${url}`}
                  className={`mx-2.5 flex items-center gap-2 rounded-lg p-2.5 font-medium hover:bg-blackLight ${currentTabRoute === name ? "bg-blackLighter hover:bg-blackLighter" : "text-white/75"}`}
                >
                  {icon && <Image alt={name} src={icon} className={`size-6 ${currentTabRoute === name ? "" : "opacity-75"}`} />}
                  {name}
                </Link>
              ))}
            </Skeleton>
          </div>

          <div className="py-2.5">
            {Object.entries(channelsByCategory).map(([categoryName, channels]) => (
              <div key={categoryName}>
                <nav className="mx-5 mb-2.5 flex items-center justify-between text-white/50">
                  <h3 className="font-medium">{categoryName}</h3>
                  <div className="flex items-center gap-1">
                    <button onClick={() => openCreateChannelModal({ chosenCategory: categoryName })}>
                      {/* Plus */}
                      <svg className="stroke-white/50" width="20" height="20" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M17.5 7L17.5 28M28 17.5L7 17.5" strokeWidth="2.5" strokeLinecap="round" />
                      </svg>
                      <span className="sr-only">Create a new channel</span>
                    </button>
                    <BiChevronDown className="text-2xl" />
                  </div>
                </nav>

                {channels.map((channel) => (
                  <div key={channel.id}>
                    <Link
                      onClick={() => {
                        if (!channel.project_categories?.id || !channel.id || !channel.channel_id) return;
                        setCategoryID(channel.project_categories.id);
                        setChannelID(channel.id);
                        setChannelUUID(channel.channel_id);
                        updateLastPressed();
                      }}
                      href={`/project/${projectInfo?.name}/${categoryName}/${
                        channel.channel_type === "discussion"
                          ? `Discussion?type=${channel.channel_type.toLowerCase().replace(/\s+/g, "_")}&id=${btoa(channel.channel_parent)}`
                          : `${channel.channel_name.replace(/\s+/g, "_")}?type=${channel.channel_type.toLowerCase().replace(/\s+/g, "_")}&id=${btoa(channel.channel_parent)}`
                      }`}
                      className={`mx-2.5 flex items-center gap-2 rounded-lg p-2.5 text-base font-medium hover:bg-[#222] ${
                        currentTabRoute === channel.channel_name ? "bg-blackLighter text-white hover:bg-blackLighter" : "text-white/75"
                      }`}
                    >
                      <div className={`${currentTabRoute === channel.channel_name ? "opacity-100" : "opacity-75"}`}>
                        {channel.channel_type === "Chat" && <Image alt="Chat Icon" className="size-6" src={icons.chat} />}
                        {channel.channel_type === "Kanban Board" && <Image alt="Kanban Icon" className="size-6" src={icons.kanban} />}
                        {channel.channel_type === "discussion" && <Image alt="Discussion Icon" className="size-6" src={icons.discussion} />}
                        {channel.channel_type === "Voice Chat" && <Image alt="Voice Icon" className="size-6" src={icons.speaker} />}
                      </div>
                      {channel.channel_type === "discussion" && <>Discussions</>}
                    </Link>

                    {channel.channel_type === "discussion" && (
                      <div className="flex flex-col">
                        {channel.channel_type === "discussion" &&
                          discussionsInfo
                            .filter((disc) => disc.channel_parent === channel.channel_id)
                            .map((disc) => (
                              <Link
                                key={disc.id}
                                href={`/project/${projectInfo?.name}/${categoryName.replace(/\s+/g, "_")}/${channel.channel_name.replace(/\s+/g, "_")}/${disc.discussion_name.replace(/\s+/g, "_")}?type=${channel.channel_type.toLowerCase().replace(/\s+/g, "_")}&id=${btoa(disc.chat_relation)}`}
                                className={`mx-2.5 ml-8 flex items-center gap-2 border-l-[3px] border-blackLighter p-2.5 text-sm font-medium text-white hover:bg-[#222] ${
                                  currentTabRoute === disc.discussion_name ? "bg-blackLighter text-white hover:bg-blackLighter" : "text-white/75"
                                }`}
                              >
                                {disc.discussion_name}
                              </Link>
                            ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        <div className="border-t border-blackLight">
          <button
            onClick={() => router.push(`/project/${projectInfo?.name}`)}
            className="flex h-[64.8px] w-full items-center justify-center space-x-2 hover:bg-[#222]/40"
          >
            <FaArrowLeft className="text-xl" />
            <h1 className="text-sm font-bold">Back to Project Home</h1>
          </button>
        </div>
      </aside>
      <Modal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        backdrop="opaque"
        size="2xl"
        hideCloseButton
        scrollBehavior="inside"
        isDismissable={true}
        classNames={{
          base: "bg-black rounded-3xl",
          header: "border border-blackLighter",
          body: "py-6",
          footer: "border-t border-blackLighter",
          closeButton: "hover:bg-white/5 active:bg-white/10",
          backdrop: "bg-black/50",
        }}
      >
        <ModalContent>{(onClose) => <CreateChannelModal prjName={projectInfo?.name} category={categoryChosen} onClose={onClose} />}</ModalContent>
      </Modal>
    </>
  );
}
