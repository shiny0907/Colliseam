"use client";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";

import { FaArrowLeft } from "react-icons/fa6";
import { HiDotsHorizontal } from "react-icons/hi";
import { RiMegaphoneLine } from "react-icons/ri";

import Calender from "../../../../../../../../public/icons/project-calendar.svg";
import Feed from "../../../../../../../../public/icons/project-Feed.svg";
import Dashboard from "../../../../../../../../public/icons/project-Dashboard.svg";

import { Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@nextui-org/react";

export default function ProjectChat() {
  const supabase = createClient();
  const router = useRouter();

  let pathname = usePathname();
  let projectName = pathname.split("/")[3];
  const [projectInfo, setProjectInfo] = useState([]);

  const getProjectInfo = async () => {
    const { data, error } = await supabase.from("projects").select("*").eq("name", projectName).single();
    if (error) {
      console.error(error);
      return;
    }
    setProjectInfo(data);
  };

  useEffect(() => {
    getProjectInfo();
  }, []);

  return (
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
            href={`/messages/p/${projectInfo?.name + link}`}
            className={`mx-2.5 flex items-center gap-2 rounded-lg p-2.5 font-medium text-white hover:bg-[#222]`}
          >
            {icon && <Image src={icon} className="size-6" />}
            {!icon && <RiMegaphoneLine className="size-6" />}
            {name}
          </Link>
        ))}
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
  );
}
