"use client";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";

import { FaArrowLeft } from "react-icons/fa6";
import { HiDotsHorizontal } from "react-icons/hi";

import Calender from "../../../../../../../public/icons/project-calendar.svg";
import Feed from "../../../../../../../public/icons/project-feed.svg";
import Dashboard from "../../../../../../../public/icons/project-dashboard.svg";
import Announcement from "../../../../../../../public/icons/project-announcements.svg";

import CreateChannelModal from "@/app/(main)/project/[projectname]/[tabname]/components/functions/createChannel";

import chat from "../../../../../../../public/icons/project-chat.svg";
import kanban from "../../../../../../../public/icons/project-kanban.svg";
import discussion from "../../../../../../../public/icons/project-discussion.svg";
import speaker from "../../../../../../../public/icons/project-speaker.svg";

import { Modal, ModalContent, useDisclosure, Dropdown, DropdownMenu, DropdownTrigger, DropdownItem } from "@nextui-org/react";
import { BiChevronDown } from "react-icons/bi";

export default function ProjectChat() {
  const supabase = createClient();
  const router = useRouter();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const [channels, setChannels] = useState([]);

  let pathname = usePathname();
  let projectName = pathname.split("/")[2];
  console.log("Project Name: " + projectName);
  const [projectInfo, setProjectInfo] = useState([]);

  const getProjectInfo = async () => {
    const { data, error } = await supabase.from("projects").select("*").eq("name", projectName).single();
    if (error) {
      console.error(error);
      return;
    }
    setProjectInfo(data);
  };

  const [channelsInfo, setChannelsInfo] = useState([]); // Store an array of channelsInfo objects

  const getChannels = async () => {
    console.log("Getting channels");
    try {
      const { data, error } = await supabase.from("project_channels").select("*").eq("project_name", projectName); // Assuming you want multiple objects
      if (error) {
        console.error(error);
        return;
      }
      setChannelsInfo(data); // Store the entire channelsInfo array
      console.log("ChannelsInfo: ", data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getProjectInfo();
    async function fetchData() {
      await getChannels();
    }
    fetchData();
  }, [projectName]);

  // New useEffect to log channels when they change
  useEffect(() => {
    console.log("Updated Channels:", channels);
  }, [channels]); // Log channels whenever they change

  return (
    <>
      <aside className="sticky top-0 z-0 flex h-screen w-72 flex-shrink-0 flex-col justify-between border-r border-r-blackLight bg-black text-white">
        <div>
          <div className="flex items-center justify-between border-b border-blackLight px-5 py-3 text-xl font-bold">
            <h2>{projectInfo?.name}</h2>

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
                  <Link href={``} className="flex w-full items-center space-x-2">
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
            {[
              {
                name: "Dashboard",
                icon: Dashboard,
                link: "/Dashboard",
              },
              {
                name: "Announcement",
                icon: Announcement,
                link: "/Announcement",
              },
              {
                name: "Project Feed",
                icon: Feed,
                link: "/Feed",
              },
              {
                name: "Calendar",
                icon: Calender,
                link: "/Calendar",
              },
            ].map(({ name, icon, link }) => (
              <Link
                href={`/project/${projectInfo?.name}${link}`}
                className={`mx-2.5 flex items-center gap-2 rounded-lg p-2.5 font-medium text-white/75 hover:bg-[#222]`}
              >
                {icon && <Image src={icon} className="size-6 opacity-75" />}
                {name}
              </Link>
            ))}
          </div>

          <div className="border-b border-blackLight py-2.5">
            {channelsInfo.map((info, index) => (
              <div key={index}>
                <nav className="mx-2.5 mb-2.5 flex items-center justify-between text-white/50">
                  <button className="flex items-center">
                    <h3 className="font-medium">{info.categoryTitle}</h3>
                    <BiChevronDown className="ml-1 text-xl" />
                  </button>
                  <button>
                    <svg className="stroke-white/50" width="20" height="20" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17.5 7L17.5 28M28 17.5L7 17.5" strokeWidth="2.5" strokeLinecap="round" />
                    </svg>
                  </button>
                </nav>

                {info.channels &&
                  info.channels.flatMap((channel) => {
                    // Flatten the structure to access channels directly
                    const channelData = channel.Nexus || channel; // Check if it's wrapped in an object
                    return (
                      <Link
                        key={channelData.id}
                        href={`/project/${projectInfo?.name}/${info.categoryTitle}/${channelData.name}`} // Access channel properties directly
                        className={`mx-2.5 flex items-center gap-2 rounded-lg p-1 px-3 text-base font-medium text-white/75 hover:bg-[#222]`}
                      >
                        {channelData.type === "Chat" ? <Image className="size-6 opacity-75" src={chat} /> : ""}
                        {channelData.type === "Kanban Board" ? <Image className="size-6 opacity-75" src={kanban} /> : ""}
                        {channelData.type === "Discussion" ? <Image className="size-6 opacity-75" src={discussion} /> : ""}
                        {channelData.type === "Voice Chat" ? <Image className="size-6 opacity-75" src={speaker} /> : ""}
                        {channelData.name}
                      </Link>
                    );
                  })}
              </div>
            ))}
          </div>

          <div className="mx-5 my-5">
            <button
              onClick={onOpen}
              className="flex w-full items-center justify-center space-x-2 rounded-full border border-white/50 px-4 py-2 hover:bg-white hover:text-black"
            >
              Create Channel
            </button>
          </div>
        </div>

        <div className="border-t border-blackLight">
          <button
            onClick={() => router.push(`/project/${projectInfo?.name}`)}
            className="flex h-[64.8px] w-full items-center justify-center space-x-2 hover:bg-[#222]/40"
          >
            <FaArrowLeft className="text-xl hover:text-black" />
            <h1 className="text-sm font-bold">Back to Project Home</h1>
          </button>
        </div>
      </aside>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
        <ModalContent>{(onClose) => <CreateChannelModal prjName={projectName} onClose={onClose} />}</ModalContent>
      </Modal>
    </>
  );
}
