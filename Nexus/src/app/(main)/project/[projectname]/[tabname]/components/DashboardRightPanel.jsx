"use client";
import { useState } from "react";
import MembersList from "./internalMembersList";

import { FaChevronDown } from "react-icons/fa6";

const DashboardRightPanel = () => {
  const [selectedFilter, setselectedFilter] = useState("All");

  return (
    <aside className="sticky top-0 z-0 ml-auto flex h-screen w-72 flex-shrink-0 flex-col overflow-hidden border-l border-l-blackLight bg-black p-5 text-white">
      <MembersList />
      {/* Border -- give -translate-x-5 to counter the padding */}
      <div className="my-5 w-72 -translate-x-5 border-t border-blackLight" />
      <div className="flex h-fit place-items-center justify-between">
        <h1 className="mb-5 text-xl font-bold">Activity</h1>
        <button className="flex h-fit w-fit translate-x-2 items-center gap-2 rounded-full px-2 py-1 text-sm hover:bg-blackLight">
          All
          <FaChevronDown />
        </button>
      </div>

      {/* <nav className="flex items-center gap-2">
        {["All", "Media", "Tasks", "Reply"].map((filterName) => (
          <span className={`rounded-lg px-4 py-2 text-sm font-bold ${selectedFilter === filterName ? "bg-primary" : "bg-blackLight"}`}>
            {filterName}
          </span>
        ))}
      </nav> */}
      <div className="flex w-full flex-col gap-2"></div>
    </aside>
  );
};

export default DashboardRightPanel;
