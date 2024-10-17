"use client";

import { useState, useEffect } from "react";

import RingChart from "./RingChart";
import DashboardRightPanel from "./DashboardRightPanel";
import TaskTable from "./TaskTable";
import { FaChevronDown } from "react-icons/fa6";

const Dashboard = () => {
  const getGreeting = () => {
    const currentHour = new Date().getHours();

    if (currentHour < 12) {
      return "Good Morning";
    } else if (currentHour < 18) {
      return "Good Afternoon";
    } else {
      return "Good Evening";
    }
  };

  const getFormattedDate = () => {
    const date = new Date();
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const [greeting, setGreeting] = useState("");
  const currentDate = getFormattedDate();

  useEffect(() => {
    setGreeting(getGreeting());
  }, []);

  const [percentage, setPercentage] = useState(60);

  return (
    <div className="flex text-white">
      <div className="flex-grow p-5">
        <div className="flex justify-between">
          <h1 className="text-2xl font-semibold">{greeting}, User</h1>
          <span className="text-sm font-medium text-white/70">{currentDate}</span>
        </div>
        <h2 className="mt-1 text-sm font-medium text-white/70">Welcome to your dashboard</h2>

        {/* Stats */}
        <div className="mt-5 flex gap-5">
          <div className="basis-1/3 rounded-xl bg-blackLight py-6 text-center font-semibold">
            <h1 className="mb-2 text-3xl">18</h1>
            <h2 className="text-lg">Tasks Completed</h2>
          </div>
          <div className="basis-1/3 rounded-xl bg-blackLight py-6 text-center font-semibold">
            <h1 className="mb-2 text-3xl">2</h1>
            <h2 className="text-lg">Milestones</h2>
          </div>
          <div className="basis-1/3 rounded-xl bg-blackLight py-6 text-center font-semibold">
            <h1 className="mb-2 text-3xl">450</h1>
            <h2 className="text-lg">Nexpoints</h2>
          </div>
        </div>

        {/* Progress Charts */}
        <h1 className="my-5 text-2xl font-semibold">Progress</h1>

        <div className="flex gap-5">
          <RingChart percentage={percentage} primaryColor="#007BFF">
            <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center">
              <h1 className="whitespace-nowrap font-bold">Chat System</h1>
              <p>{percentage}%</p>
            </div>
          </RingChart>

          <RingChart percentage={percentage} primaryColor="#007BFF">
            <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center">
              <h1 className="whitespace-nowrap font-bold">Home UI</h1>
              <p>{percentage}%</p>
            </div>
          </RingChart>
        </div>
        {/* TEMPRARY INPUT TO CHECK ANIMATION */}
        <input type="range" min="0" max="100" value={percentage} onChange={(e) => setPercentage(Number(e.target.value))} />

        {/* Tasks */}
        <nav className="mt-5 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">
            Your Tasks
            <span className="ml-5 text-sm font-medium text-white/70">Done 30%</span>
          </h1>

          <button className="flex translate-x-2 items-center gap-2 rounded-full px-2 py-1 text-sm hover:bg-blackLight">
            All
            <FaChevronDown />
          </button>
        </nav>

        <div className="mt-5">
          <TaskTable />
        </div>
      </div>
      <DashboardRightPanel />
    </div>
  );
};

export default Dashboard;
