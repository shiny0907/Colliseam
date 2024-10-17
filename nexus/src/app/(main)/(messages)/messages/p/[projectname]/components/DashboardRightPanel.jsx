import { useState } from "react";
import MembersList from "./internalMembersList";

const DashboardRightPanel = () => {
  const [selectedFilter, setselectedFilter] = useState("All");

  return (
    <aside className="sticky top-0 z-0 ml-auto flex h-screen w-72 flex-shrink-0 flex-col border-l border-l-blackLight bg-black p-5 text-white">
      <MembersList />

      <h1 className="my-3 text-xl font-bold">Activity</h1>
      <nav className="flex items-center gap-2">
        {["All", "Media", "Tasks", "Reply"].map((filterName) => (
          <span className={`rounded-lg px-4 py-2 text-sm font-bold overflow-hidden ${selectedFilter === filterName ? "bg-primary" : "bg-blackLight"}`}>{filterName}</span>
        ))}
      </nav>
      <div className="flex w-full flex-col gap-2"></div>
    </aside>
  );
};

export default DashboardRightPanel;
