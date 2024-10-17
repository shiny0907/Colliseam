import { HiDotsHorizontal } from "react-icons/hi";
import Link from "next/link";

import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@nextui-org/react";

export default function TaskTable() {
  return <h1>TABLE HERE</h1>;
}

const DropdownMoreIcon = () => {
  return (
    <Dropdown
      placement="bottom-end"
      shouldBlockScroll={false}
      classNames={{
        content: "p-0",
      }}
      offset={0}
    >
      <DropdownTrigger>
        <button className="flex items-center justify-center rounded-full p-2 text-2xl font-semibold text-white hover:bg-blackLight">
          <HiDotsHorizontal />
        </button>
      </DropdownTrigger>
      <DropdownMenu
        itemClasses={{
          base: "rounded-lg hover:bg-blackLight text-white",
          title: "text-sm font-semibold flex gap-1.5 items-center",
        }}
        classNames={{
          base: "p-0",
          list: "bg-black border border-blackLight rounded-xl overflow-hidden p-2",
        }}
      >
        <DropdownItem className="text-white" textValue="Contact Owner">
          <Link href={``} className="flex w-full items-center space-x-2">
            <p className="mr-4">Contact Owner</p>
          </Link>
        </DropdownItem>

        <DropdownItem className="text-white" textValue="Settings">
          <Link href={``} className="flex w-full items-center space-x-2">
            <p className="mr-4">Settings</p>
          </Link>
        </DropdownItem>

        <DropdownItem className="text-danger" textValue="Report">
          Report Project
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
};
