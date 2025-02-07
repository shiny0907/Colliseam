"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { FaArrowLeft, FaPlus } from "react-icons/fa6";
import { HiDotsHorizontal } from "react-icons/hi";
import { BiChevronDown } from "react-icons/bi";
import { Modal, ModalContent, useDisclosure, Dropdown, DropdownMenu, DropdownTrigger, DropdownItem, Skeleton } from "@nextui-org/react";
import CreateChannelModal from "@/app/(main)/project/[projectname]/[tabname]/components/modals/CreateChannel";
import CreateCategoryModal from "@/app/(main)/project/[projectname]/[tabname]/components/modals/CreateCategory";
import { useNavigation } from "@/lib/store/navigation";
import { useUnreadChannelMessages } from "@/hooks/useUnreadChannelMessages";
import { hash } from "lucide-react";
import Kanban from "public/icons/project-kanban.svg";
import Discussion from "public/icons/project-discussion.svg";
import DashboardIcon from "public/icons/project-dashboard.svg";
import AnnouncementIcon from "public/icons/project-announcements.svg";
import ChatIcon from "public/icons/project-chat.svg";
import StickyNotes from "public/icons/project-stickynotes.svg";
import SpeakerIcon from "public/icons/project-speaker.svg";

function ChannelItem({ channel, projectInfo, category, currentTabRoute, pathname, icons }) {
  const unreadCount = useUnreadChannelMessages(channel.id);

  return (
    <Link
      href={`/project/${projectInfo?.name}/${category.category_name}/${channel.channel_type === "Discussion" ? "Discussion" : `${channel.channel_name}`}/?type=${channel.channel_type}&id=${channel.channel_type === "Discussion" ? btoa(category.id) : btoa(channel.id)}`}
      className={`group flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm font-medium text-white/80 transition-all duration-75 hover:bg-blackLight hover:text-white ${
        pathname?.includes(btoa(channel.id)) ? "bg-[#2b2b2b] text-white" : ""
      }`}
    >
      <div className="flex items-center gap-1.5">
        {channel.channel_type === "chat" ? (
          <Image src={ChatIcon} alt="Chat" className="size-5 text-white/50" />
        ) : channel.channel_type === "kanban" ? (
          <Image src={Kanban} alt="Kanban" className="size-5 text-white/50" />
        ) : channel.channel_type === "Discussion" ? (
          <Image src={Discussion} alt="Discussion" className="size-5 text-white/50" />
        ) : channel.channel_type === "dashboard" ? (
          <Image src={DashboardIcon} alt="Dashboard" className="size-5 text-white/50" />
        ) : channel.channel_type === "announcements" ? (
          <Image src={AnnouncementIcon} alt="Announcements" className="size-5 text-white/50" />
        ) : channel.channel_type === "Sticky Notes" ? (
          <Image src={StickyNotes} alt="Sticky Notes" className="size-5 text-white/50" />
        ) : (
          <Image src={SpeakerIcon} alt="Speaker" className="size-5 text-white/50" />
        )}
        <span className="line-clamp-1">{channel.channel_name}</span>
      </div>
      {unreadCount > 0 && (
        <div className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-medium text-white">
          {unreadCount > 99 ? "99+" : unreadCount}
        </div>
      )}
    </Link>
  );
}

export default function ProjectLeftPanelClient({ projectInfo, categoriesInfo, channelsInfo, userRole, staticLinks, loaded = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { isOpen: isOpen2, onOpen: onOpen2, onOpenChange: onOpenChange2 } = useDisclosure();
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

  function openCreateChannelModal() {
    onOpen();
  }

  function updateLastPressed() {
    const projectStorage = JSON.parse(localStorage.getItem("projectStorage")) || {};
    // console.log("LocalStorage:", projectStorage);
    if (!projectStorage[projectInfo?.name]) {
      projectStorage[projectInfo?.name] = { currentRoute: pathname };
      console.log("Setting current route:", pathname);
    } else {
      // projectStorage[projectInfo?.name].lastPressed[category] = currentTabRoute;
      projectStorage[projectInfo?.name].currentRoute = pathname;
      console.log("Setting current route:", pathname);
    }
    localStorage.setItem("projectStorage", JSON.stringify(projectStorage));
  }

  useEffect(() => {
    updateLastPressed();
  }, []);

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

                {userRole === "owner" && (
                  <DropdownItem className="text-white" textValue="Settings">
                    <Link href={`/project/${projectInfo?.name}/settings`} className="flex w-full items-center space-x-2">
                      <p className="mr-4">Settings</p>
                    </Link>
                  </DropdownItem>
                )}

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
                  href={`/project/${projectInfo?.name}/${url}`}
                  className={`mx-2.5 flex items-center gap-2 rounded-lg p-2.5 font-medium hover:bg-blackLight ${currentTabRoute === name ? "bg-blackLighter hover:bg-blackLighter" : "text-white/75"}`}
                >
                  {icon && <Image alt={name} src={icon} className={`size-6 ${currentTabRoute === name ? "" : "opacity-75"}`} />}
                  {name}
                </Link>
              ))}
            </Skeleton>
          </div>

          {/* Categories and Channels */}
          <div className="flex flex-col gap-6">
            {categoriesInfo?.map((category) => {
              const categoryChannels = channelsInfo?.filter((channel) => channel.channel_parent === category.id);
              // console.log("Category", category);
              // console.log("Category Channels", categoryChannels);
              return (
                <div key={category.id} className="flex flex-col gap-2">
                  <nav className="mx-5 mb-1 flex items-center justify-between text-white/50">
                    <h3 className="font-medium">{category.category_name}</h3>
                    <div className="flex items-center gap-2">
                      {userRole !== "member" && (
                        <>
                          <button
                            onClick={() => {
                              openCreateChannelModal();
                              setCategoryID(category.id);
                            }}
                            className="rounded-lg p-1 transition-colors hover:bg-blackLight"
                          >
                            <svg
                              className="stroke-white/50"
                              width="20"
                              height="20"
                              viewBox="0 0 35 35"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path d="M17.5 7L17.5 28M28 17.5L7 17.5" strokeWidth="2.5" strokeLinecap="round" />
                            </svg>
                          </button>

                          <Dropdown>
                            <DropdownTrigger>
                              <button className="rounded-lg p-1 transition-colors hover:bg-blackLight">
                                <HiDotsHorizontal className="text-lg text-white/50" />
                              </button>
                            </DropdownTrigger>
                            <DropdownMenu
                              aria-label="Static Actions"
                              className="bg-blackLight text-white"
                              itemClasses={{
                                base: "rounded-lg data-[hover=true]:bg-blackLighter data-[hover=true]:text-white outline-none",
                              }}
                            >
                              <DropdownItem key="edit">Edit Category</DropdownItem>
                              <DropdownItem key="delete" className="text-danger" color="danger">
                                Delete Category
                              </DropdownItem>
                            </DropdownMenu>
                          </Dropdown>
                        </>
                      )}
                    </div>
                  </nav>
                  {/* Channels */}
                  <div className="ml-3 flex w-11/12 flex-col gap-1">
                    {categoryChannels?.map((channel) => (
                      <ChannelItem
                        key={channel.id}
                        channel={channel}
                        projectInfo={projectInfo}
                        category={category}
                        currentTabRoute={currentTabRoute}
                        pathname={pathname}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="border-t border-blackLight">
          <button onClick={onOpen2} className="flex h-[64.8px] w-full items-center justify-center space-x-2 hover:bg-blackLighter">
            <FaPlus className="text-xl" />
            <h1 className="text-sm font-bold">New Category</h1>
          </button>
          <button
            onClick={() => router.push(`/project/${projectInfo?.name}`)}
            className="flex h-[64.8px] w-full items-center justify-center space-x-2 hover:bg-blackLighter"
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
        size="xl"
        hideCloseButton
        scrollBehavior="outside"
        isDismissable={true}
        classNames={{
          base: "bg-black border border-blackLighter rounded-3xl",
          wrapper: "overflow-hidden",
          body: "p-0",
          footer: "border-t border-blackLighter",
          closeButton: "hover:bg-white/5 active:bg-white/10",
          backdrop: "bg-black/50",
        }}
      >
        <ModalContent>{(onClose) => <CreateChannelModal onClose={onClose} />}</ModalContent>
      </Modal>
      <Modal
        isOpen={isOpen2}
        onOpenChange={onOpenChange2}
        backdrop="opaque"
        size="xl"
        hideCloseButton
        scrollBehavior="outside"
        isDismissable={true}
        classNames={{
          base: "bg-black border border-blackLighter rounded-3xl",
          wrapper: "overflow-hidden",
          body: "p-0",
          footer: "border-t border-blackLighter",
          closeButton: "hover:bg-white/5 active:bg-white/10",
          backdrop: "bg-black/50",
        }}
      >
        <ModalContent>{(onClose) => <CreateCategoryModal onClose={onClose} />}</ModalContent>
      </Modal>
    </>
  );
}
