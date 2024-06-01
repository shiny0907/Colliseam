// 'use client'
import LeftPnlSect1 from "@/app/home/components/panelsections/leftpnl-sect1";
import LeftPnlCommunities from "@/app/home/components/panelsections/leftpnl-communities";
import LeftPnlRecent from "@/app/home/components/panelsections/leftpnl-recent";
import LeftPnlForYou from "@/app/home/components/panelsections/leftpnl-foryou";
import styles from "@/app/ui/styles.module.css";

export default function ProfileQuickLinks({ uid, url, username }) {
  return (
    <div
      className={`sticky top-[var(--header-height)] text-[#1E1E1E] bg-[#fff] h-[var(--screen-height)] overflow-y-scroll w-full pb-2 py-4 pl-4 pr-2 flex flex-col justify-between ${styles.scroll}`}
    >
      <LeftPnlSect1 />
      <LeftPnlCommunities />
      <LeftPnlRecent />
      <LeftPnlForYou />
    </div>
  );
}
