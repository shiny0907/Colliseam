"use client";
import { useState } from "react";
import MembersList from "./internalMembersList";

import styles from "@/app/ui/styles.module.css";

import { FaChevronDown } from "react-icons/fa6";
import { BiChevronDown } from "react-icons/bi";

const DashboardRightPanel = () => {
  const [selectedFilter, setselectedFilter] = useState("All");
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <aside
      className={`sticky top-0 z-0 ml-auto h-screen w-72 overflow-x-hidden overflow-y-scroll border-l border-l-blackLight bg-black p-5 text-white ${styles.scroll}`}
    >
      <MembersList />
      {/* Border -- give -translate-x-5 to counter the padding */}
      <div className="my-5 w-72 -translate-x-5 border-t border-blackLight" />

      <div>
        <nav className="flex items-center justify-between">
          <h1 className="flex items-center gap-2 text-xl font-bold">
            Activity
            <BiChevronDown
              onClick={() => setIsExpanded((prev) => !prev)}
              className={`cursor-pointer text-2xl duration-200 ${isExpanded ? "" : "rotate-180"}`}
            />
          </h1>

          <button className="flex w-fit translate-x-2 items-center gap-2 rounded-full px-2 py-1 text-sm hover:bg-blackLight">
            All
            <FaChevronDown />
          </button>
        </nav>

        {/* Activity */}
        <div className={`flex w-full flex-col gap-2 duration-200 ${!isExpanded ? "h-0 opacity-0" : "mt-5 opacity-100"}`}>
          <div className="h-40 w-full rounded-xl bg-blackLight"></div>
          <div className="h-40 w-full rounded-xl bg-blackLight"></div>
          <div className="h-40 w-full rounded-xl bg-blackLight"></div>
          <div className="h-40 w-full rounded-xl bg-blackLight"></div>
          <div className="h-40 w-full rounded-xl bg-blackLight"></div>
        </div>
      </div>
    </aside>
  );
};

export default DashboardRightPanel;
