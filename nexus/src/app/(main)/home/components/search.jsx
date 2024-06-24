import Image from "next/image";

import { IoIosSearch } from "react-icons/io";
import notification from "../../../../../public/icons/home-bell.svg";
import inbox from "../../../../../public/icons/home-inbox.svg";

export default function Search() {
  return (
    <nav className="flex items-center justify-between mx-5 gap-5">
      <div className="flex items-center rounded-full bg-blackLight gap-1.5 flex-1">
        <label className="cursor-pointer" htmlFor="searchInput">
          <IoIosSearch className="ml-2 text-2xl opacity-70" />
        </label>
        <input id="searchInput" placeholder="Search" type="text" className="border-none outline-none bg-transparent py-2 flex-1" />
      </div>

      <div className="flex text-[1.8rem] gap-3">
        <button>
          <Image className="size-7" src={inbox} />
        </button>
        <button>
          <Image className="size-7" src={notification} />
        </button>
      </div>
    </nav>
  );
}
