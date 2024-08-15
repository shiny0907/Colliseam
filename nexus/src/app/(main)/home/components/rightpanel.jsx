import Trending from "./trending";
import Tags from "./tags";
import Projects from "./projects";
import Search from "./search";
import styles from "@/app/ui/styles.module.css";

export default function RightPanel() {
  return (
    <aside className={`sticky top-0 flex h-screen flex-col gap-5 border-r border-r-blackLight pt-5 text-white`}>
      <Search />
      <div className={`flex w-full flex-grow flex-col gap-5 overflow-y-scroll ${styles.scroll} border-t border-t-blackLight pb-5 pl-5 pr-3.5`}>
        <Trending />
        <Tags />
        <Projects />
      </div>
    </aside>
  );
}
