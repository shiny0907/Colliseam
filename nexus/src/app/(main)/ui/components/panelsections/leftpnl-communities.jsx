"use client";

import Link from "next/link";
import Image from "next/image";
import CommunityItem from "./communities-item";
import Dropdown from "../../../../../../public/icons/home-dropdownBigIcon.svg";
import CreateCommunity from "../../functionality/createcommunity";
import { useVisibility } from "../../statemanagement/VisibilityContext";

export default function LeftPnlCommunities() {
  const { changeVisibility } = useVisibility();
  return (
    <div className={` flex flex-col justify-center items-center py-4 space-y-4 border-y-[#e9e9e9] border-x-0 border-[1px]`}>
      <div className="flex w-full items-center pl-2 pr-2">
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

      <div className="flex flex-col space-y-4 w-full pl-2 pr-2">
        <button className="flex w-full h-full" onClick={() => changeVisibility("community")}>
          <div className="w-full h-full flex flex-row space-x-6 font-medium">
            <div className="flex rounded-full w-[2rem] h-[2rem] shrink-0 -mr-4 items-center justify-center">
              <svg width="1.5em" height="1.5em" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M13 1L13 25M25 13L1 13" stroke="#1E1E1E" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <div className="flex items-center w-full">
              <h1 className={`text-base`}>Create Your Own</h1>
            </div>
          </div>
        </button>

        <CommunityItem title={`Nexus`} />
        <CommunityItem title={`Neuralink`} />
        <CommunityItem title={`Nexus`} />
        <CommunityItem title={`Nexus`} />
      </div>
    </div>
  );
}
