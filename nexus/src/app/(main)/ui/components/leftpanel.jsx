"use client";

import LeftPnlSect1 from "./panelsections/leftpnl-sect1";
import LeftPnlTags from "./panelsections/leftpnl-tags";
import LeftPnlProjects from "./panelsections/leftpnl-projects";
import LeftPnlPFP from "./panelsections/leftpnl-pfp";
import CreatePost from "../functionality/createpost";
import CreateCommunity from "../functionality/createcommunity";

import styles from "@/app/ui/styles.module.css";
import { useVisibility } from "../statemanagement/VisibilityContext";

import NexusLogo from "../../../../../public/nexusbrand/newLogo.png";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

export default function LeftPanel({ uuid, avatarUrl, username, fullName }) {
  useEffect(() => {
    document.body.classList.remove("no-scrollbar");
  }, []);

  const { visibleModal } = useVisibility();
  return (
    <>
      {visibleModal === "post" && <CreatePost />}
      {visibleModal === "community" && <CreateCommunity />}

      <div className="sticky top-0 flex h-screen w-64 flex-shrink-0 flex-col border-r border-r-blackLight bg-black text-white">
        <div className={`flex flex-shrink flex-grow flex-col overflow-y-scroll pl-5 pr-3 pt-5 ${styles.scroll}`}>
          <div className="w-full px-2 pb-3">
            <Link href="/home">
              <Image src={NexusLogo} alt="Nexus Logo" />
            </Link>
          </div>
          <LeftPnlSect1 />
          <LeftPnlTags uid={uuid} />
          <LeftPnlProjects uid={uuid} />
        </div>

        <div className="sticky bottom-0 w-full flex-shrink flex-grow-0">
          <LeftPnlPFP avatar_urll={avatarUrl} username={username} fullName={fullName} />
        </div>
      </div>
    </>
  );
}
