"use client";

// nextjs
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { IoIosSearch } from "react-icons/io";

import Link from "next/link";
import Image from "next/image";

// Icons
import Search from "public/icons/quickfind-search.svg";
import Plus from "public/icons/quickfind-plus.svg";
import Help from "public/icons/quickfind-help.svg";
import Github from "public/icons/social-githubw.svg";

// Components
// icons and assets
import { FaArrowLeft, FaPlus } from "react-icons/fa6";
import { HiDotsHorizontal } from "react-icons/hi";

export default function ProjectLeftPanelClient() {
  const router = useRouter();

  const routes = [
    {
      name: "Search Projects",
      link: "/projects/quickfind",
      icon: "Search",
    },
    {
      name: "View your Projects",
      link: "/projects/quickfind/view-projects",
      icon: "None",
    },
    {
      name: "Add project",
      link: "/projects/quickfind/repositories",
      icon: "Github",
    },
    {
      name: "Compatibility Test",
      link: "/projects/quickfind/compatibility",
      icon: "None",
    },
    {
      name: "Help",
      link: "/projects/quickfind/help",
      icon: "Help",
    },
  ];

  return (
    <>
      <aside className="sticky top-0 z-0 flex h-screen w-80 flex-shrink-0 flex-col justify-between bg-black text-white">
        <div className="ml-8 flex h-full items-center justify-center">
          {/* Categories and Channels */}
          <div className="flex w-64 flex-col justify-start rounded-2xl border border-blackLighter">
            <div className="mt-2 flex items-center p-3">
              <h1 className="text-xl font-bold">Options -</h1>
            </div>
            {routes.map((item) => (
              <div className="flex items-center border-t border-blackLighter">
                <button
                  key={item.name}
                  onClick={() => router.push(`${item.link}`)}
                  className={`flex w-full items-center justify-between p-3 text-base hover:bg-blackLight ${item.name === "Help" && `rounded-b-2xl`}`}
                >
                  {item.name}
                  {item.icon === "None" ? (
                    ""
                  ) : (
                    <Image src={item.icon === "Search" ? Search : item.icon === "Github" ? Github : Help} alt={item.name} width={20} height={20} />
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
