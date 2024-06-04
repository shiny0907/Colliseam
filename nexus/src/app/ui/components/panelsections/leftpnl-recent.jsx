import Link from "next/link";
import Image from "next/image";
import CommunityItem from "@/app/ui/components/panelsections/communities-item";
import Dropdown from "../../../../../public/icons/home-dropdownBigIcon.svg";

export default function LeftPnlRecent() {
  return (
    <div
      className={` flex flex-col justify-center items-center py-4 space-y-4
             
        `}
    >
      <div className="flex w-full items-center pl-2 pr-2">
        <Link href="" className="text-base font-bold">
          Recent
        </Link>
        <Image
          src={Dropdown}
          width={20}
          height={"auto"}
          className="ml-auto transition-all duration-150 ease-in-out hover:rotate-180 hover:cursor-pointer"
        />
      </div>
    </div>
  );
}
