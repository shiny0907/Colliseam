"use client";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";

import { FaArrowLeft } from "react-icons/fa6";
import { HiDotsHorizontal } from "react-icons/hi";
import { RiMegaphoneLine } from "react-icons/ri";

import Calender from "../../../../../../../public/icons/project-calendar.svg";
import Feed from "../../../../../../../public/icons/project-Feed.svg";
import Dashboard from "../../../../../../../public/icons/project-Dashboard.svg";
import CreateChannelModal from '@/app/(main)/project/[projectname]/[tabname]/components/functions/createChannel'

import { Modal, ModalContent, useDisclosure, Dropdown, DropdownMenu, DropdownTrigger, DropdownItem } from "@nextui-org/react";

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
      const { data, error } = await supabase
        .from("project_channels")
        .select("*")
        .eq("project_name", projectName); // Assuming you want multiple objects
      if (error) {
        console.error(error);
        return;
      }
      setChannelsInfo(data); // Store the entire channelsInfo array
      console.log('ChannelsInfo: ', data);
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    getProjectInfo();
    async function fetchData() {
      await getChannels();
    }
    fetchData();
  }, [projectName]);

  // New useEffect to log channels when they change
  useEffect(() => {
    console.log('Updated Channels:', channels);
  }, [channels]); // Log channels whenever they change

  return (
    <>
      <aside className="sticky top-0 z-0 flex h-screen w-72 flex-shrink-0 flex-col border-r border-r-blackLight bg-black text-white">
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
                className={`mx-2.5 flex items-center gap-2 rounded-lg p-2.5 font-medium text-white hover:bg-[#222]`}
              >
                {icon && <Image src={icon} className="size-6" />}
                {!icon && <RiMegaphoneLine className="size-6" />}
                {name}
              </Link>
            ))}
            {channelsInfo.map((info, index) => ( // Iterate over each channelsInfo object
              <div key={index}> {/* Use index as key for the outer map */}
                <h3 className="mx-2.5 font-bold">{info.categoryTitle}</h3> {/* Access other data from channelsInfo */}
                {info.channels && info.channels.map((channel) => ( // Check if channels exist and map over them
                  <Link
                    key={channel.id} // Add a unique key for each link
                    href={`/project/${projectInfo?.name}/${info.categoryTitle}/${channel.name}`} // Access channel properties directly
                    className={`mx-2.5 flex items-center gap-2 rounded-lg p-2.5 font-medium text-white text-base hover:bg-[#222]`}
                  >
                    {channel.name}
                  </Link>
                ))}
              </div>
            ))}
            <button onClick={onOpen} className="flex w-full items-center justify-center space-x-2 rounded-full border border-white/50 px-4 py-2 hover:bg-white hover:text-black">
              Create Channel
            </button>
        </div>

        <div className="flex w-full items-center justify-self-end px-5">
          <button
            onClick={() => router.push(`/project/${projectInfo?.name}`)}
            className="flex w-full items-center justify-center space-x-2 rounded-full border border-white/50 px-4 py-2 hover:bg-white hover:text-black"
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
