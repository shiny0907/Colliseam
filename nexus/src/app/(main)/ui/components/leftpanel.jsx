"use client";

import LeftPnlSect1 from "./panelsections/leftpnl-sect1";
import LeftPnlCommunities from "./panelsections/leftpnl-communities";
import LeftPnlRecent from "./panelsections/leftpnl-yourprjct";
import LeftPnlForYou from "./panelsections/leftpnl-foryou";
import styles from "@/app/ui/styles.module.css";
import { useVisibility } from "../statemanagement/VisibilityContext";
import CreatePost from "../functionality/createpost";
import CreateCommunity from "../functionality/createcommunity";

export default function LeftPanel() {
  const { visibleModal } = useVisibility();
  return (
    <>
      {visibleModal === "post" && <CreatePost />}
      {visibleModal === "community" && <CreateCommunity />}
      <div className="hidden md:flex md:w-60 flex-shrink-0">
        <div
          className={`sticky top-[var(--header-height)] text-black bg-[#fff] h-[var(--screen-height)] overflow-y-scroll w-full pb-2 py-4 pl-4 pr-2 flex flex-col justify-between ${styles.scroll}`}
        >
          <LeftPnlSect1 />
          <LeftPnlCommunities />
          <LeftPnlRecent />
          {/* <LeftPnlForYou /> */}
        </div>
      </div>
    </>
  );
}
