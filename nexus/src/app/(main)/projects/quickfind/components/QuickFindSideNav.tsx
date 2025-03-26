"use client";

// nextjs
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { IoIosSearch } from "react-icons/io";

import Link from "next/link";
import Image from "next/image";

// Icons
import Search from "public/icons/quickfind-search.svg";
import Plus from "public/icons/home-plus.svg";
import Help from "public/icons/quickfind-help.svg";
import Github from "public/icons/social-githubw.svg";
import Eye from "public/icons/icon-eye.svg";

// Components
// icons and assets
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";

export default function ProjectLeftPanelClient() {
  const router = useRouter();

  const routes = [
    {
      name: "Search Projects",
      link: "/projects/quickfind",
      icon: "Search",
    },
    {
      name: "View Your Projects",
      link: "/projects/quickfind/view-projects",
      icon: "Eye",
    },
    {
      name: "Compatibility Test",
      link: "/projects/quickfind/compatibility",
      icon: "Github",
    },
    {
      name: "Help",
      link: "/projects/quickfind/help",
      icon: "Help",
    },
  ];

  return (
    <>
      <aside className="sticky top-0 z-0 flex h-screen w-64 flex-shrink-0 flex-col justify-between border-r border-blackLighter bg-black text-white">
        {/* Categories and Channels */}
        <div className="flex flex-col justify-start space-y-5 rounded-2xl">
          <div className="border-b border-blackLighter">
            <div className="my-2 mt-2 flex items-center p-3 px-6">
              <h1 className="text-2xl font-bold">Quick Find</h1>
            </div>
          </div>
          <div className="flex flex-col justify-start space-y-2 px-3">
            {routes.map((item) => (
              <div className="flex items-center">
                <Link
                  key={item.name}
                  href={item.link}
                  className={`flex w-full items-center gap-3 rounded-xl p-3 text-base font-bold hover:bg-blackLight ${item.name === "Help" && `rounded-b-2xl`}`}
                >
                  {item.icon === "None" ? (
                    <div className="w-5"></div> /* Empty space for alignment when no icon */
                  ) : (
                    <Image
                      src={item.icon === "Search" ? Search : item.icon === "Github" ? Github : item.icon === "Eye" ? Eye : Help}
                      alt={item.name}
                      width={item.icon === "Eye" ? 20 : 20}
                      height={item.icon === "Eye" ? 20 : 20}
                    />
                  )}
                  <span>{item.name}</span>
                </Link>
              </div>
            ))}
            <Link
              href="/projects/quickfind/repositories"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-lg font-bold hover:bg-primaryHover"
            >
              <Image src={Plus} alt="Add" width={25} height={25} />
              Add a Project
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
