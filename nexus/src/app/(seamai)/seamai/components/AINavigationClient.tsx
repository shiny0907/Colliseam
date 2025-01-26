"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Home, BarChart2, Settings, Users, Folder } from "lucide-react";

import NavItem from "@/components/navigation/NavItem";
import "../ui/modernTextStyles.css";

export default function AiNavigationSideBar() {
  const router = useRouter();
  const pathname = usePathname();
  const segments = pathname.split("/") || [];
  const currentTabRoute = segments[segments.length - 1].replace(/%20/g, " ");

  return (
    <aside className="sticky top-0 z-0 flex h-screen w-72 flex-shrink-0 flex-col justify-between border-r-2 border-r-blackLight bg-black text-white">
      <div className="text-white">
        <div className="flex items-center justify-between border-b border-blackLight px-5 py-3 text-xl font-bold">
          <h1 className="seamai-text text-3xl">SeamAI</h1>
        </div>
        <div className="flex flex-col gap-1 border-b border-blackLight py-2.5">
          <NavItem
            icon={Home}
            href={`/seamai/dashboard`}
            className={`nav-links mx-2.5 flex items-center gap-2 rounded-lg p-2.5 text-lg font-medium hover:bg-blackLight ${currentTabRoute === "dashboard" ? "bg-blackLighter hover:bg-blackLighter" : "text-white/75"}`}
          >
            Dashboard
          </NavItem>
        </div>
      </div>
    </aside>
  );
}
