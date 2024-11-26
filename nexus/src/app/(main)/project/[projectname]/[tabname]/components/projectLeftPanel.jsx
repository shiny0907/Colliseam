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

import chat from "../../../../../../../public/icons/project-chat.svg";
import kanban from "../../../../../../../public/icons/project-kanban.svg";
import discussion from "../../../../../../../public/icons/project-discussion.svg";
import speaker from "../../../../../../../public/icons/project-speaker.svg";

import CreateChannelModal from "@/app/(main)/project/[projectname]/[tabname]/components/functions/createChannel";

import { Modal, ModalContent, useDisclosure, Dropdown, DropdownMenu, DropdownTrigger, DropdownItem } from "@nextui-org/react";
import { BiChevronDown } from "react-icons/bi";

export default function ProjectLeftPanel() {
  const supabase = createClient();
  const router = useRouter();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  let pathname = usePathname();
  const currentTabRoute = pathname.split("/").slice(-1)[0];

  let projectName = pathname.split("/")[2];
  const [projectInfo, setProjectInfo] = useState([]);
  const [categoryChosen, setCategoryChosen] = useState("");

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
    // console.log("Getting channels");
    try {
      const { data, error } = await supabase.from("project_channels").select("*").eq("project_name", projectName); // Assuming you want multiple objects
      if (error) {
        console.error(error);
        return;
      }
      setChannelsInfo(data);
      // console.log("ChannelsInfo: ", data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      await getProjectInfo();
      await getChannels();
    };
    fetchData();
  }, []);

  function openCreateChannelModal({chosenCategory}){
    setCategoryChosen(chosenCategory);
    onOpen();
  }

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
                url: "Dashboard",
                icon: Dashboard,
              },
              {
                name: "Announcement",
                url: "Announcement",
                icon: Announcement,
              },
              {
                name: "Project Feed",
                url: "Feed",
                icon: Feed,
              },
              {
                name: "Calendar",
                url: "Calendar",
                icon: Calender,
              },
              {
                name: "Chat",
                url: "Chat",
                icon: chat
              }
            ].map(({ name, url, icon }) => (
              <Link
                key={name}
                href={`/project/${projectInfo?.name}/${url}`}
                className={`mx-2.5 flex items-center gap-2 rounded-lg p-2.5 font-medium hover:bg-blackLight ${currentTabRoute === name ? "bg-blackLighter hover:bg-blackLighter" : "text-white/75"}`}
              >
                {icon && <Image alt={name} src={icon} className={`size-6 ${currentTabRoute === name ? "" : "opacity-75"}`} />}
                {name}
              </Link>
            ))}
          </div>

          <div className="py-2.5">
            {channelsInfo.map((info) => (
              <div key={info.created_at}>
                <nav className="mx-5 mb-2.5 flex items-center justify-between text-white/50">
                  <h3 className="font-medium">{info.categoryTitle}</h3>

                  <div className="flex items-center gap-1">
                    <button onClick={() => openCreateChannelModal({ chosenCategory: info.categoryTitle })}>
                      {/* Plus to open the createChannel modal */}
                      <svg className="stroke-white/50" width="20" height="20" viewBox="0 0 35 35" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M17.5 7L17.5 28M28 17.5L7 17.5" strokeWidth="2.5" strokeLinecap="round" />
                      </svg>
                    </button>
                    <BiChevronDown className="text-2xl" />
                  </div>
                </nav>

                {info.channels &&
                  info.channels.map(({ name, type }) => (
                    <Link
                      key={name}
                      href={`/project/${projectInfo?.name}/${info.categoryTitle}/${name}?type=${type}`} // Access channel properties directly
                      className={`mx-2.5 flex items-center gap-2 rounded-lg p-2.5 text-base font-medium hover:bg-[#222] ${currentTabRoute === name ? "bg-blackLighter text-white hover:bg-blackLighter" : "text-white/75"}`}
                    >
                      <div className={`${currentTabRoute === name ? "opacity-100" : "opacity-75"}`}>
                        {type === "Chat" ? <Image alt="Chat Icon" className="size-6" src={chat} /> : ""}
                        {type === "Kanban Board" ? <Image alt="Kanban Icon" className="size-6" src={kanban} /> : ""}
                        {type === "Discussion" ? <Image alt="Discussion Icon" className="size-6" src={discussion} /> : ""}
                        {type === "Voice Chat" ? <Image alt="Voice Icon" className="size-6" src={speaker} /> : ""}
                      </div>

                      {name}
                    </Link>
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
            <FaArrowLeft className="text-xl hover:text-black" />
            <h1 className="text-sm font-bold">Back to Project Home</h1>
          </button>
        </div>
      </aside>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} backdrop="opaque" size="2xl" hideCloseButton scrollBehavior="inside">
        <ModalContent>{(onClose) => <CreateChannelModal prjName={projectName} category={categoryChosen} onClose={onClose} />}</ModalContent>
      </Modal>
    </>
  );
}