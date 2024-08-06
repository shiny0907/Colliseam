"use client";

import LeftPnlSect1 from "./panelsections/leftpnl-sect1";
import LeftPnlProjects from "./panelsections/leftpnl-projects";
import LeftPnlPFP from "./panelsections/leftpnl-pfp";
import Notifications from '@/app/(main)/ui/components/Notifications'

import styles from "@/app/ui/styles.module.css";

import NexusIcon from "../../../../../public/nexusbrand/iconTransparentbg.svg";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

export default function LeftPanel({ uuid, avatarUrl, username, fullName }) {
  useEffect(() => {
    document.body.classList.remove("no-scrollbar");
  }, []);

  return (
    <>
      <div className="flex">
        <div className="sticky top-0 flex h-screen flex-shrink-0 flex-col items-center border-r border-r-blackLight bg-black text-white">
          <div className={`flex flex-grow flex-col items-center overflow-y-scroll pb-8 pl-1.5 ${styles.scroll}`}>
            <Link href="/home" className="my-5 px-2.5">
              <Image className="size-12" src={NexusIcon} alt="Nexus Logo" />
            </Link>
            <LeftPnlSect1 />
            <LeftPnlProjects uid={uuid} />
          </div>

          <div className="sticky bottom-0 w-full">
            <LeftPnlPFP avatar_urll={avatarUrl} username={username} fullName={fullName} />
          </div>
        </div>
        <Notifications/>
      </div>

    </>
  );
}
