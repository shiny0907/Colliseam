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

export default function LeftPanel({ uuid, avatarUrl, username, fullName }) {
  const { visibleModal } = useVisibility();
  return (
    <>
      {visibleModal === "post" && <CreatePost />}
      {visibleModal === "community" && <CreateCommunity />}

      <div className="flex flex-col flex-shrink-0 w-64 sticky top-0 h-screen bg-black text-white border-r-[1px] border-r-blackLight">
        <div className="px-5 w-full pl-5 pt-5">
          <Image src={NexusLogo} alt="Nexus Logo" />
        </div>

        <div className={`pl-5 pr-2.5 flex flex-col justify-between flex-shrink pt-5 overflow-y-scroll ${styles.scroll}`}>
          <LeftPnlSect1 />
          <LeftPnlQuestions />
          <LeftPnlProjects uid={uuid} />
        </div>

        <div className="absolute w-full bottom-0">
          <LeftPnlPFP avatar_urll={avatarUrl} username={username} fullName={fullName} />
        </div>
      </div>
    </>
  );
}
