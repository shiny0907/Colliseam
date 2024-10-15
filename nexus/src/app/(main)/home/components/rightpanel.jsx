import Trending from "./trending";
import Tags from "./tags";
import Friends from "./friends";

import Search from "./search";
import styles from "@/app/ui/styles.module.css";

export default function RightPanel() {
  return (
    <aside className={`sticky top-0 flex h-screen w-full flex-col gap-5 border-r border-r-blackLight pt-5 text-white`}>
      <div className="pr-10">
        <Search className='w-full' />
      </div>
      
      <div className={`flex w-full flex-grow flex-col gap-5 overflow-y-scroll ${styles.scroll} border-t border-t-blackLight pb-5 pl-5 pr-3.5`}>
        <Trending />
        <Tags />
        <Friends />
      </div>
    </aside>
  );
}
