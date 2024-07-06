import Image from "next/image";

import { IoIosSearch } from "react-icons/io";
import notification from "../../../../../public/icons/home-bell.svg";
import inbox from "../../../../../public/icons/home-inbox.svg";

export default function Search() {
  return (
    <nav className="mx-5 flex items-center justify-between gap-5">
      <div className="flex flex-1 items-center gap-1.5 rounded-full bg-blackLight">
        <label className="cursor-pointer" htmlFor="searchInput">
          <IoIosSearch className="ml-2 text-2xl opacity-70" />
        </label>
        <input id="searchInput" placeholder="Search" type="text" className="flex-1 border-none bg-transparent py-2 outline-none" />
      </div>

      <div className="flex gap-3 text-[1.8rem]">
        <button>
          <Image className="size-8" src={inbox} alt="" />
        </button>
        <button>
          <Image className="size-8" src={notification} alt="" />
        </button>
      </div>
    </nav>
  );
}
