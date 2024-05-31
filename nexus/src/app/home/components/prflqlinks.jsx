// 'use client'
import LeftPnlSect1 from "@/app/home/components/panelsections/leftpnl-sect1";
import LeftPnlCommunities from "@/app/home/components/panelsections/leftpnl-communities";
import LeftPnlRecent from "@/app/home/components/panelsections/leftpnl-recent";
import LeftPnlForYou from "@/app/home/components/panelsections/leftpnl-foryou";
import styles from "@/app/ui/styles.module.css";

export default function ProfileQuickLinks({ uid, url, username }) {
  return (
    <div
      className={`sticky top-[var(--header-height)] text-[#1E1E1E] bg-[#F7F7F7] h-[var(--screen-height)] overflow-y-scroll w-72 pb-2 p-4 border-r-gray-400 border-opacity-50 border-2 border-y-0 border-l-0 flex flex-col justify-between ${styles.scroll}`}
    >
      <LeftPnlSect1 />
      <LeftPnlCommunities />
      <LeftPnlRecent />
      <LeftPnlForYou />
    </div>
  );
}
