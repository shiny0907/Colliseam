import Trending from "./trending";
import Jobs from "./jobs";
import Search from "./search";
import styles from "@/app/ui/styles.module.css";

export default function RightPanel() {
  return (
    <aside className={`border-r border-r-blackLight text-white sticky top-0 h-screen flex flex-col pt-5 gap-5`}>
      <Search />
      <div className={`w-full flex flex-grow flex-col gap-5 overflow-y-scroll ${styles.scroll} pl-5 pr-3 pb-5 border-t border-t-blackLight`}>
        <Trending />
        <Jobs />
      </div>
    </aside>
  );
}
