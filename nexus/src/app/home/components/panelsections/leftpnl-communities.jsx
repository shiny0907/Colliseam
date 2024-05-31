import Link from "next/link";
import Image from "next/image";
import CommunityItem from "@/app/home/components/communities-item";
import Dropdown from "../../../../../public/icons/home-dropdownBigIcon.svg";

export default function LeftPnlCommunities() {
  return (
    <div
      className={` flex flex-col justify-center items-center mt-6 space-y-4
            border-t-[#1e1e1e] border-b-0 border-opacity-10 border-[1px] border-x-0 py-2
        `}
    >
      <div className="flex w-full items-center">
        <Link href="" className="text-base font-bold">
          Communities
        </Link>
        <Image
          src={Dropdown}
          width={20}
          height={"auto"}
          className="ml-auto transition-all duration-150 ease-in-out hover:rotate-180 hover:cursor-pointer"
        />
      </div>
      <div className="flex flex-col space-y-4 w-full ">
        <CommunityItem title={`Nexus`} />
        <CommunityItem title={`Neuralink`} />
        <CommunityItem title={`Nexus`} />
        <CommunityItem title={`Nexus`} />
      </div>
    </div>
  );
}
