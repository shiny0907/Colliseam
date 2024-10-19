import React from "react";
import Link from "next/link";

import { HiDotsHorizontal } from "react-icons/hi";
import Chip from "./Chip";

import {
  Table,
  TableHeader,
  TableBody,
  TableColumn,
  TableRow,
  TableCell,
  Dropdown,
  DropdownMenu,
  DropdownItem,
  DropdownTrigger,
  Tooltip,
} from "@nextui-org/react";

const columns = [
  {
    label: "NAME",
    key: "name",
  },
  {
    label: "TIME",
    key: "time",
  },
  {
    label: "PRIORITY",
    key: "priority",
  },
  {
    label: " ",
    key: "actions",
  },
];

const Tasks = [
  {
    id: 1,
    name: "Landing",
    time: "Thurs 9:00PM",
    priority: "low",
    actions: "action",
  },
  {
    id: 2,
    name: "Landing",
    time: "Thurs 9:00PM",
    priority: "low",
    actions: "action",
  },
  {
    id: 3,
    name: "App development and design",
    time: "Thurs 9:00PM",
    priority: "high",
    actions: "action",
  },
  {
    id: 4,
    name: "Landing",
    time: "Thurs 9:00PM",
    priority: "mid",
    actions: "action",
  },
  {
    id: 5,
    name: "Landing",
    time: "Thurs 9:00PM",
    priority: "high",
    actions: "action",
  },
];

export default function TaskTable() {
  const renderCell = React.useCallback((task, columnKey) => {
    const cellValue = task[columnKey];

    switch (columnKey) {
      case "name":
        return (
          <>
            {cellValue.length > 18 ? (
              <Tooltip
                offset={8}
                placement="top"
                showArrow={true}
                openDelay={500}
                classNames={{
                  content: ["py-2 px-4 bg-black shadow-xl", "rounded-lg border border-blackLight p-2.5 text-sm font-semibold text-white"],
                }}
                content={cellValue}
              >
                <h1 className="overflow-hidden whitespace-nowrap font-semibold">{`${cellValue.slice(0, 16)}...`}</h1>
              </Tooltip>
            ) : (
              <h1 className="overflow-hidden whitespace-nowrap font-semibold">{cellValue}</h1>
            )}
          </>
        );
      case "time":
        return <h2 className="w-fit rounded-full bg-blackLight px-4 py-2 text-center text-xs font-semibold">{cellValue}</h2>;
      case "priority":
        return <Chip priority={cellValue} />;
      case "actions":
        return (
          <div className="flex w-full justify-end">
            <DropdownMoreIcon />
          </div>
        );
      default:
        return cellValue;
    }
  }, []);

  return (
    <Table classNames={{ td: "p-0 py-1" }} removeWrapper aria-label="Individual User Tasks">
      <TableHeader columns={columns}>
        {(column) => (
          <TableColumn className="h-fit p-0" width={column.key !== 3 ? `${99 / 3}%` : `1%`} key={column.key}>
            <span className="text-xs font-bold text-white/50">{column.label}</span>
          </TableColumn>
        )}
      </TableHeader>
      <TableBody items={Tasks}>
        {(item) => <TableRow key={item.id}>{(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}</TableRow>}
      </TableBody>
    </Table>
  );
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
        <button className="flex translate-x-2 items-center justify-center rounded-full p-2 text-2xl font-semibold text-white hover:bg-blackLight">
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
