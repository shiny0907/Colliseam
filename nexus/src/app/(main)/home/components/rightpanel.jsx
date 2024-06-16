import Trending from "./trending";
import Jobs from "./jobs";
import Search from "./search";
import styles from "@/app/ui/styles.module.css";

export default function RightPanel() {
  return (
    <div className={`border-r-[1px] border-r-[#222] text-white sticky top-0 h-screen flex flex-col gap-4 pl-4 pr-2 py-4 overflow-y-scroll ${styles.scroll}`}>
      <Search />
      <Trending />
      <Jobs />
    </div>
  );
}
