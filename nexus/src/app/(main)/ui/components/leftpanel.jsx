"use client";

import LeftPnlSect1 from "./panelsections/leftpnl-sect1";
import LeftPnlProjects from "./panelsections/leftpnl-projects";
import LeftPnlQuestions from "./panelsections/leftpnl-questions";
import LeftPnlPFP from "./panelsections/leftpnl-pfp";
import styles from "@/app/ui/styles.module.css";
import { useVisibility } from "../statemanagement/VisibilityContext";
import CreatePost from "../functionality/createpost";
import CreateCommunity from "../functionality/createcommunity";
import NexusLogo from "../../../../../public/nexusbrand/nexuslogo.svg";
import Image from "next/image";

export default function LeftPanel({ uuid, avatarUrl, username, fullName }) {
  const { visibleModal } = useVisibility();
  return (
    <>
      {visibleModal === "post" && <CreatePost />}
      {visibleModal === "community" && <CreateCommunity />}

      <div className="flex flex-col flex-shrink-0 w-60 sticky top-0 h-screen">
        <div className="w-full pl-6 pr-20 py-4 bg-white">
          <Image src={NexusLogo} alt="Nexus Logo" />
        </div>
        <div className={`flex-shrink text-black bg-white overflow-y-scroll pb-2 py-4 pl-4 pr-2 flex flex-col justify-between ${styles.scroll}`}>
          <LeftPnlSect1 />
          <LeftPnlQuestions />
          <LeftPnlProjects uid={uuid} />
        </div>
        <div className="h-16 w-full sticky bottom-0">
          <LeftPnlPFP avatar_urll={avatarUrl} username={username} fullName={fullName} />
        </div>
      </div>
    </>
  );
}
