import Image from "next/image";
import { IoIosSearch } from "react-icons/io";

export default function Search() {
  return (
    <div className="flex items-center rounded-full bg-blackLight gap-2.5 mx-5 border-b-[1px] border-b-[#222]">
      <IoIosSearch className="ml-2.5 text-2xl" />
      <input placeholder="Search" type="text" className="border-none outline-none bg-transparent py-2 flex-1" />
    </div>
  );
}
