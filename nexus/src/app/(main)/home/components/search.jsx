import { IoIosSearch } from "react-icons/io";

export default function Search() {
  return (
    <nav className="w-full flex items-center justify-between gap-5">
      <div className="flex flex-1 items-center gap-1.5 rounded-full bg-blackLight">
        <label className="cursor-pointer" htmlFor="searchInput">
          <IoIosSearch className="ml-3 text-2xl opacity-75 text-white" />
        </label>
        <input id="searchInput" placeholder="Search" type="text" className="flex-1 border-none text-white bg-transparent py-2 outline-none" />
      </div>
    </nav>
  );
}
