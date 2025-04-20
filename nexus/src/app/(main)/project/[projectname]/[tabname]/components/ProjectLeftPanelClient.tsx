"use client";

// nextjs
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useNavigation } from "@/lib/store/zustand/navigation";
import { useProject } from "@/lib/store/zustand/project";

import Link from "next/link";
import Image from "next/image";

// Components
import CreateChannelModal from "@/app/(main)/project/[projectname]/[tabname]/components/modals/CreateChannel";
import CreateCategoryModal from "@/app/(main)/project/[projectname]/[tabname]/components/modals/CreateCategory";
import { Modal, ModalContent, useDisclosure, Dropdown, DropdownMenu, DropdownTrigger, DropdownItem, Skeleton } from "@heroui/react";

// icons and assets
import { FaArrowLeft, FaPlus } from "react-icons/fa6";
import { HiDotsHorizontal } from "react-icons/hi";
import { useUnreadChannelMessages } from "@/hooks/useUnreadChannelMessages";
import Kanban from "public/icons/project-kanban.svg";
import Discussion from "public/icons/project-discussion.svg";
import DashboardIcon from "public/icons/project-dashboard.svg";
import AnnouncementIcon from "public/icons/project-announcements.svg";
import ChatIcon from "public/icons/project-chat.svg";
import StickyNotes from "public/icons/project-stickynotes.svg";
import SpeakerIcon from "public/icons/project-speaker.svg";

interface Category {
  id: string;
  category_name: string;
  project_id: string;
}

interface Channel {
  id: string;
  channel_name: string;
  channel_type: string;
  project_categories?: Category;
}

interface ProjectInfo {
  id: string;
  name: string;
}

interface StaticLink {
  name: string;
  url: string;
  icon: any;
  key: string;
}

interface Icons {
  [key: string]: any;
}

interface ChannelItemProps {
  channel: Channel;
  projectInfo: ProjectInfo;
  category: Category;
  currentTabRoute: string;
  pathname: string | null;
  icons: Icons;
}

function ChannelItem({ channel, projectInfo, category, currentTabRoute, pathname, icons }: ChannelItemProps) {
  const unreadCount = useUnreadChannelMessages(channel.id);
  return (
    <Link
      href={`/project/${projectInfo?.name}/${category.category_name}/${channel.channel_type === "Discussion" ? "Discussion" : `${channel.channel_name}`}/?type=${channel.channel_type}&id=${channel.channel_type === "Discussion" ? btoa(category.id) : btoa(channel.id)}`}
      className={`group flex w-full items-center justify-between rounded-lg p-2.5 text-[15px] font-medium text-white transition-all duration-75 hover:bg-blackLight hover:text-white ${
        pathname?.includes(btoa(channel.id)) ? "bg-[#2b2b2b] text-white" : "opacity-75"
      }`}
    >
      <div className="flex items-center gap-2">
        {channel.channel_type === "chat" ? (
          <Image src={ChatIcon} alt="Chat" className="size-6 text-white/50" />
        ) : channel.channel_type === "Kanban" ? (
          <Image src={Kanban} alt="Kanban" className="size-6 text-white/50" />
        ) : channel.channel_type === "Discussion" ? (
          <Image src={Discussion} alt="Discussion" className="size-6 text-white/50" />
        ) : channel.channel_type === "dashboard" ? (
          <Image src={DashboardIcon} alt="Dashboard" className="size-6 text-white/50" />
        ) : channel.channel_type === "announcements" ? (
          <Image src={AnnouncementIcon} alt="Announcements" className="size-6 text-white/50" />
        ) : channel.channel_type === "Sticky Notes" ? (
          <Image src={StickyNotes} alt="Sticky Notes" className="size-6 text-white/50" />
        ) : (
          <Image src={SpeakerIcon} alt="Speaker" className="size-6 text-white/50" />
        )}
        <span className="line-clamp-1">{channel.channel_name}</span>
      </div>
      {unreadCount > 0 ? (
        <div className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-medium text-white">
          {unreadCount > 99 ? "99+" : unreadCount}
        </div>
      ) : null}
    </Link>
  );
}

interface ProjectLeftPanelClientProps {
  projectInfo: ProjectInfo;
  categoriesInfo: Category[];
  channelsInfo: Channel[];
  userRole: string;
  staticLinks: StaticLink[];
  loaded?: boolean;
  icons: Icons;
  discussionsInfo?: any[];
}

export default function ProjectLeftPanelClient({
  projectInfo,
  categoriesInfo,
  channelsInfo,
  userRole,
  staticLinks,
  loaded = false,
  icons,
  discussionsInfo = [],
}: ProjectLeftPanelClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { isOpen: isOpen2, onOpen: onOpen2, onOpenChange: onOpenChange2 } = useDisclosure();
  const [isLoaded, setIsLoaded] = useState(loaded);
  const { setCategoryID } = useNavigation();
  const { project } = useProject();

  // Group channels by category
  const channelsByCategory: { [key: string]: Channel[] } = {};
  channelsInfo?.forEach((channel) => {
    const categoryName = channel.project_categories?.category_name;
    if (categoryName) {
      if (!channelsByCategory[categoryName]) {
        channelsByCategory[categoryName] = [];
      }
      channelsByCategory[categoryName].push(channel);
    }
  });

  // Extract the current tab route from the pathname
  const pathSegments = pathname?.split("/") || [];
  const projectIndex = pathSegments.findIndex((segment) => segment === "project");
  const currentTabRoute = pathSegments[projectIndex + 2] || "";

  const openCreateChannelModal = (categoryID: string) => {
    setCategoryID(categoryID);
    onOpen();
  };

  const updateLastPressed = (categoryID: string) => {
    // Store the last pressed category ID in the navigation store
    setCategoryID(categoryID);
  };

  useEffect(() => {
    // Set isLoaded to true once the component mounts
    if (!isLoaded) {
      setIsLoaded(true);
    }
  }, [isLoaded]);

  return (
    <>
      <aside className="scrollbar-thin h-full w-64 overflow-y-auto border-r border-blackLighter bg-black text-white">
        <div className="scrollbar-thin flex h-[calc(100vh-129.6px)] flex-col overflow-y-auto">
          <div className="flex items-center justify-between border-b border-blackLight px-5 py-2 text-xl font-bold">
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
                <DropdownItem key="contact-owner" className="text-white" textValue="Contact Owner">
                  <Link href={``} className="flex w-full items-center space-x-2">
                    <p className="mr-4">Contact Owner</p>
                  </Link>
                </DropdownItem>

                {userRole === "owner" ? (
                  <DropdownItem key="settings" className="text-white" textValue="Settings">
                    <Link href={`/project/${projectInfo?.name}/settings`} className="flex w-full items-center space-x-2">
                      <p className="mr-4">Settings</p>
                    </Link>
                  </DropdownItem>
                ) : null}

                <DropdownItem key="report" className="text-danger" color="danger">
                  Report Project
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
          <div className="flex flex-col gap-5 p-2.5">
            {/* Static Links */}

            <div className="flex flex-col gap-1">
              {staticLinks?.map((link) => (
                <Link
                  key={link.key}
                  href={`/project/${projectInfo?.name}/${link.url}`}
                  className={`group flex w-full items-center gap-2 rounded-lg p-2.5 text-[15px] font-medium text-white transition-all duration-75 hover:bg-blackLight hover:text-white ${
                    pathname?.includes(link.url) ? "bg-[#2b2b2b] text-white" : "opacity-75"
                  }`}
                >
                  <Image src={link.icon} alt={link.name} className="size-6 text-white/50" />
                  <span>{link.name}</span>
                </Link>
              ))}
            </div>

            {/* Categories and Channels */}

            {categoriesInfo?.map((category) => {
              const categoryChannels = channelsByCategory[category.category_name] || [];
              return (
                <div key={category.id} className="flex flex-col gap-1">
                  <nav className="flex items-center justify-between px-2.5">
                    <h2 className="text-xs font-semibold uppercase text-white/50" onClick={() => updateLastPressed(category.id)}>
                      {category.category_name}
                    </h2>
                    <div className="flex items-center gap-1">
                      {userRole === "owner" || userRole === "admin" || userRole === "moderator" ? (
                        <>
                          <button
                            onClick={() => openCreateChannelModal(category.id)}
                            className="rounded-lg p-1 transition-colors hover:bg-blackLight hover:text-primary"
                            aria-label="Create channel"
                            title="Create new channel"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="text-white/50 hover:text-primary"
                            >
                              <path d="M5 12h14" />
                              <path d="M12 5v14" />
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
                      ) : null}
                    </div>
                  </nav>
                  {/* Channels */}
                  <div className="flex flex-col gap-1">
                    {categoryChannels?.map((channel) => (
                      <ChannelItem
                        key={channel.id}
                        channel={channel}
                        projectInfo={projectInfo}
                        category={category}
                        currentTabRoute={currentTabRoute}
                        pathname={pathname}
                        icons={icons}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="border-t border-blackLighter">
          <button onClick={onOpen2} className="flex w-full items-center justify-center space-x-2 p-5 hover:bg-blackLight">
            <FaPlus className="text-xl" />
            <h1 className="text-sm font-bold">New Category</h1>
          </button>
          <button
            onClick={() => router.push(`/project/${projectInfo?.name}`)}
            className="flex w-full items-center justify-center space-x-2 p-5 hover:bg-blackLight"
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
