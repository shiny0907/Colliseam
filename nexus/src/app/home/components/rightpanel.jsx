import Trending from "@/app/home/components/trending";
import Jobs from "@/app/home/components/jobs";
import Search from "@/app/home/components/search";
import styles from "@/app/ui/styles.module.css";

export default function RightPanel() {
  return (
    // <div className="sticky top-[var(--header-height)] h-[var(--screen-height)] w-max flex flex-col overflow-y-scroll scrollbar-thin scrollbar-hidden py-4">
    <div className={`sticky top-[var(--header-height)] h-[var(--screen-height)] flex flex-col py-4 overflow-y-scroll ${styles.scroll}`}>
      {/* Insert trending things, jobs */}
      <div className="flex flex-col space-y-4 ">
        <Search />
        <Trending />
        <Jobs />
      </div>
    </div>
  );
}
