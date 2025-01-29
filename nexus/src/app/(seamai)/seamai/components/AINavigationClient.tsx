"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Home, BarChart2, Settings, Users, Folder, ChevronRight } from "lucide-react";
import { FaArrowLeft } from "react-icons/fa6";

import NavItem from "@/components/navigation/NavItem";
import "../ui/modernTextStyles.css";

export default function AiNavigationSideBar() {
  const router = useRouter();
  const pathname = usePathname();
  const segments = pathname.split("/") || [];
  const currentTabRoute = segments[segments.length - 1].replace(/%20/g, " ");

  return (
    <aside className="sticky top-0 z-0 flex h-screen w-72 flex-shrink-0 flex-col justify-between border-r border-blackLight bg-gradient-to-b from-[rgb(17,17,17)] via-[rgb(20,20,20)] to-[rgb(17,17,17)] text-white shadow-2xl">
      <div className="text-white">
        <div className="relative flex items-center justify-between px-5 py-6 after:absolute after:bottom-0 after:left-0 after:right-0 after:h-px after:bg-gradient-to-r after:from-transparent after:via-[rgb(65,120,230)]/20 after:to-transparent">
          <h1 className="seamai-text text-3xl font-bold tracking-tight">SeamAI</h1>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          <NavItem href="/" icon={Home}>
            Dashboard
          </NavItem>
          <NavItem href="/projects" icon={Folder}>
            Projects
          </NavItem>
          <NavItem href="/analytics" icon={BarChart2}>
            Analytics
          </NavItem>
          <NavItem href="/team" icon={Users}>
            Team
          </NavItem>
          <NavItem href="/settings" icon={Settings}>
            Settings
          </NavItem>
        </nav>
      </div>
      <div className="border-t border-blackLight">
        <button onClick={() => router.push(`/home`)} className="flex h-[64.8px] w-full items-center justify-center space-x-2 hover:bg-[#222]/40">
          <FaArrowLeft className="text-xl" />
          <h1 className="text-sm font-bold">Back to Home</h1>
        </button>
      </div>
    </aside>
  );
}
