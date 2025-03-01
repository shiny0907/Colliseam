"use client";

// nextjs
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

import Link from "next/link";
import Image from "next/image";

// Components
// icons and assets
import { FaArrowLeft, FaPlus } from "react-icons/fa6";
import { HiDotsHorizontal } from "react-icons/hi";

export default function ProjectLeftPanelClient() {
  const router = useRouter();

  const routes = [
    {
      name: "Repositories",
      link: "/projects/quickfind/repositories",
    },
    {
      name: "Prospects",
      link: "/projects/quickfind/prospects",
    },
    {
      name: "Help",
      link: "/projects/quickfind/help",
    },
  ];

  return (
    <>
      <aside className="sticky top-0 z-0 flex h-screen w-72 flex-shrink-0 flex-col justify-between border-r border-r-blackLight bg-black text-white">
        <div className="">
          <div className="flex items-center justify-between border-b border-blackLight px-5 py-3 text-xl font-bold">
            <h1 className="text-xl font-bold">QuickFind Navigation</h1>
          </div>
          {/* Categories and Channels */}
          <div className="flex flex-col gap-2 px-5 py-2.5">
            {routes.map((item) => (
              <button key={item.name} onClick={() => router.push(item.link)} className="flex items-center gap-3 rounded-xl p-3 hover:bg-blackLight">
                {item.name}
              </button>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}
