"use client";

import LeftPnlSect1 from "./panelsections/leftpnl-sect1";
import LeftPnlProjects from "./panelsections/leftpnl-projects";
import LeftPnlQuestions from "./panelsections/leftpnl-questions";
import LeftPnlPFP from "./panelsections/leftpnl-pfp"
import styles from "@/app/ui/styles.module.css";
import { useVisibility } from "../statemanagement/VisibilityContext";
import CreatePost from "../functionality/createpost";
import CreateCommunity from "../functionality/createcommunity";


export default function LeftPanel(uuid, avatar_url, username) {
  const { visibleModal } = useVisibility();
  return (
    <>
      {visibleModal === "post" && <CreatePost />}
      {visibleModal === "community" && <CreateCommunity />}
      <div className="hidden md:flex md:w-60 flex-shrink-0 md:flex-col">
        <div
          className={`sticky top-0 text-black bg-[#fff] h-[var(--screen-height)]  w-full pb-2 py-4 pl-4 pr-2 flex flex-col justify-between ${styles.scroll}`}
        >
          <div className={` ${styles.scroll} overflow-y-scroll`}>
            <LeftPnlSect1 />
            <LeftPnlQuestions />
            <LeftPnlProjects uid={uuid} />
          </div>
          
        </div>
        <div className={`absolute -bottom-16 w-full `}>
          <LeftPnlPFP avatar_urll={avatar_url} username={username}  />
        </div>
        
      </div>
      
    </>
  );
}
