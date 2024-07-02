"use client";

import LeftPnlSect1 from "./panelsections/leftpnl-sect1";
import LeftPnlProjects from "./panelsections/leftpnl-projects";
import LeftPnlQuestions from "./panelsections/leftpnl-questions";
import LeftPnlPFP from "./panelsections/leftpnl-pfp";
import CreatePost from "../functionality/createpost";
import CreateCommunity from "../functionality/createcommunity";

import styles from "@/app/ui/styles.module.css";
import { useVisibility } from "../statemanagement/VisibilityContext";

import NexusLogo from "../../../../../public/nexusbrand/newLogo.png";
import Image from "next/image";
import Link from 'next/link'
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

      <div className="flex flex-col flex-shrink-0 w-64 sticky top-0 h-screen bg-black text-white border-r border-r-blackLight">
        <div className={`pl-5 pr-3 flex flex-col flex-grow flex-shrink pt-5 overflow-y-scroll ${styles.scroll}`}>
          <div className="w-full pb-5 px-2">
            <Link href="/home">
              <Image src={NexusLogo} alt="Nexus Logo" />
            </Link>
          </div>
          <LeftPnlSect1 />
          <LeftPnlQuestions />
          <LeftPnlProjects uid={uuid} />
        </div>

        <div className="sticky w-full bottom-0 flex-shrink flex-grow-0">
          <LeftPnlPFP avatar_urll={avatarUrl} username={username} fullName={fullName} />
        </div>
      </div>
    </>
  );
}
