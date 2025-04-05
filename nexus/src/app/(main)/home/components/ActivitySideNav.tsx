"use client";

import Calendar from "@/app/ui/components/activity/AcitivityCalendar";

export default function ActivitySideNav() {
  return (
    <aside className="sticky top-0 z-0 flex h-screen w-80 flex-shrink-0 flex-col justify-between border-l border-blackLighter bg-black text-white">
      <div className="flex flex-col">
        <div className="mt-4 flex items-center justify-center border-b border-blackLighter">
          <Calendar />
        </div>
        <div className="flex flex-col p-5">
          <h1 className="text-2xl font-bold">Activity</h1>
        </div>
      </div>
    </aside>
  );
}
