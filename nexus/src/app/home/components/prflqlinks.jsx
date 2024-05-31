// 'use client'
import LeftPnlSect1 from "@/app/home/components/panelsections/leftpnl-sect1";
import LeftPnlCommunities from "@/app/home/components/panelsections/leftpnl-communities";
import LeftPnlRecent from "@/app/home/components/panelsections/leftpnl-recent";
import LeftPnlForYou from "@/app/home/components/panelsections/leftpnl-foryou";

export default function ProfileQuickLinks({ uid, url, username }) {
  return (
    <div className="sticky top-[var(--header-height)] text-[#1E1E1E] bg-[#ffffff] h-[var(--screen-height)] overflow-y-scroll w-96 pb-2 p-4 flex flex-col justify-between scrollbar-thin scrollbar-hidden">
      <LeftPnlSect1 />
      <LeftPnlCommunities />
      <LeftPnlRecent />
      <LeftPnlForYou />
    </div>
  );
}
