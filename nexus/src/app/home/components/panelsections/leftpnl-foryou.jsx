import Link from "next/link";
import Image from "next/image";
import ForYouItem from "@/app/home/components/foryou-item";
import Dropdown from "../../../../../public/icons/home-dropdownBigIcon.svg";

export default function LeftPnlForYou() {
  return (
    <div
      className={`flex flex-col justify-center items-center space-y-4 py-4 border-t-[#1e1e1e] border-b-0 border-opacity-10 border-[1px] border-x-0 `}
    >
      <div className="flex w-full items-center pl-2 pr-2">
        <Link href="" className="text-base font-bold">
          For You
        </Link>
        <Image
          src={Dropdown}
          width={20}
          height={"auto"}
          className="ml-auto transition-all duration-150 ease-in-out hover:rotate-180 hover:cursor-pointer"
        />
      </div>
      <div className="flex flex-col space-y-4 w-full pl-2 pr-2">
        <ForYouItem title={`Nexus`} /> {/* Fix problem with expanding div with different types of text */}
        <ForYouItem title={`Nexus`} />
        <ForYouItem title={`Nexus`} />
        <ForYouItem title={`Nexus`} />
      </div>
    </div>
  );
}
