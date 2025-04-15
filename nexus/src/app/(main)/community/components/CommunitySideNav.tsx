"use client";

import Calendar from "@/ui/components/activity/ActivityCalendar";

export default function CommunitySideNav() {
  return (
    <aside className="sticky bottom-0 top-0 z-0 flex h-[calc(100vh-3rem)] w-80 flex-shrink-0 flex-col justify-between border-l border-blackLighter bg-black text-white">
      <div className="flex flex-col">
        {/* <div className="mt-4 flex items-center justify-center border-b border-blackLighter">
          <Calendar />
        </div> */}
        <div className="flex flex-col p-5">
          <h1 className="text-2xl font-bold">Communities</h1>
        </div>
      </div>
    </aside>
  );
}
