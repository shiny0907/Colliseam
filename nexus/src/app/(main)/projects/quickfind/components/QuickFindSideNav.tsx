"use client";

// nextjs
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";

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
  const [style, setStyle] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (scrollRef.current) {
      const rect = scrollRef.current.getBoundingClientRect();
      if (rect.top < 0) {
        scrollRef.current.style.transform = "translateY(-3rem)";
        setStyle("");
      } else {
        scrollRef.current.style.transform = "translateY(0)";
        setStyle("");
      }
    }
  };

  // useEffect(() => {
  //   window.addEventListener("scroll", handleScroll);
  //   return () => {
  //     window.removeEventListener("scroll", handleScroll);
  //   };
  // }, []);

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
      <aside
        ref={scrollRef}
        className="sticky bottom-0 top-0 z-10 flex h-[calc(100vh-3rem)] w-64 flex-shrink-0 flex-col justify-between border-r border-blackLighter bg-black text-white"
      >
        {/* Categories and Channels */}
        <div className="flex flex-col justify-start rounded-2xl">
          <div className="border-b border-blackLighter">
            <div className="flex items-center p-5">
              <h1 className="text-xl font-bold">Explore</h1>
            </div>
          </div>
          <div className="mx-2.5 flex flex-col justify-start py-2.5">
            {routes.map((item) => (
              <div key={item.name} className="flex items-center">
                <Link
                  key={item.name}
                  href={item.link}
                  className={`flex w-full items-center gap-2 rounded-lg p-2.5 font-medium hover:bg-blackLight ${item.name === "Help" && `rounded-lg`}`}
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
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-bold hover:bg-primaryHover"
            >
              <Image src={Plus} alt="Add" width={25} height={25} />
              Create Project
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
