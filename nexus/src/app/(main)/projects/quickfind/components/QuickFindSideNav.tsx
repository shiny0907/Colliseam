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
      name: "Add a project",
      link: "/projects/quickfind/repositories",
      icon: "Plus",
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
        <div className="flex h-full items-center justify-center">
          {/* Categories and Channels */}
          <div className="flex w-60 flex-col justify-start gap-2 rounded-2xl border border-blackLighter">
            <div className="flex items-center p-3">
              <h1 className="text-xl font-bold">Options -</h1>
            </div>
            {routes.map((item) => (
              <div className="flex flex-col items-center border-t border-blackLighter">
                <button
                  key={item.name}
                  onClick={() => router.push(`${item.link}`)}
                  className="flex w-full items-center justify-between gap-3 p-3 hover:bg-blackLight"
                >
                  {item.name}
                  {item.icon === "None" ? (
                    ""
                  ) : (
                    <Image src={item.icon === "Search" ? Search : item.icon === "Plus" ? Plus : Help} alt={item.name} width={20} height={20} />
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
