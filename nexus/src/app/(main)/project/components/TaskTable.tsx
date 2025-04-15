"use client";
import { useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import Chip from "@/app/(main)/project/[projectname]/[tabname]/components/Chip";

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
} from "@heroui/react";

const columns = [
  {
    label: "PROJECT",
    key: "project",
    width: 25,
  },
  {
    label: "NAME",
    key: "name",
    width: 25,
  },
  {
    label: "TIME",
    key: "time",
    width: 25,
  },
  {
    label: "PRIORITY",
    key: "priority",
    width: 25,
  },
  // {
  //   label: " ",
  //   key: "actions",
  //   width: 25,
  // },
];

const Tasks = [
  {
    id: 1,
    project: "Colliseam",
    name: "Landing",
    time: "Thurs 9:00PM",
    priority: "low",
    actions: "action",
  },
  {
    id: 2,
    project: "Colliseam",
    name: "Landing",
    time: "Thurs 9:00PM",
    priority: "low",
    actions: "action",
  },
  {
    id: 3,
    project: "Colliseam",
    name: "App development and design",
    time: "Thurs 9:00PM",
    priority: "high",
    actions: "action",
  },
  {
    id: 4,
    project: "Colliseam",
    name: "Landing",
    time: "Thurs 9:00PM",
    priority: "mid",
    actions: "action",
  },
  {
    id: 5,
    project: "Colliseam",
    name: "Landing",
    time: "Thurs 9:00PM",
    priority: "high",
    actions: "action",
  },
];

export default function TaskTable({ tasks }: { tasks?: typeof Tasks }) {
  const pathname = usePathname();
  const [pageType, setPageType] = useState("Home");
  const projectname = pathname.split("/")[1];

  useEffect(() => {
    if (projectname) {
      setPageType("Project");
    }
  }, [projectname]);

  const renderCell = useCallback(
    (task: any, columnKey: any) => {
      const cellValue = task[columnKey];

      switch (columnKey) {
        case "project":
          return <h1 className="whitespace-nowrap text-sm font-semibold text-white">{pageType === "Project" ? projectname : cellValue}</h1>;
        case "name":
          return <h1 className="whitespace-nowrap text-sm font-semibold text-white">{"cellValue"}</h1>;
        case "time":
          return <h2 className="whitespace-nowrap text-sm font-semibold text-white">{cellValue}</h2>;
        case "priority":
          return <Chip priority={cellValue} />;
        // case "actions":
        // return (
        //   <div className="flex w-full justify-end">
        //     <DropdownMoreIcon />
        //   </div>
        // );
        default:
          return cellValue;
      }
    },
    [pageType],
  );

  return (
    <Table classNames={{ td: "p-0 py-1 " }} removeWrapper aria-label="Individual User Tasks">
      <TableHeader columns={columns}>
        {(column) => (
          <TableColumn className="h-fit p-0" width={`${column.width}%`} key={column.key}>
            <span className="text-xs font-bold text-white/50">{column.label}</span>
          </TableColumn>
        )}
      </TableHeader>
      {tasks?.length! > 0 || tasks === undefined ? (
        <TableBody items={tasks}>
          {(item) => <TableRow key={item.id}>{(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}</TableRow>}
        </TableBody>
      ) : (
        <TableBody>
          <TableRow>
            <TableCell colSpan={columns.length} className="h-fit p-0">
              <div className="flex items-center justify-center">
                <p className="text-medium font-medium text-white/75">No tasks found</p>
              </div>
            </TableCell>
          </TableRow>
        </TableBody>
      )}
    </Table>
  );
}

// const DropdownMoreIcon = () => {
//   return (
//     <Dropdown
//       placement="bottom-end"
//       shouldBlockScroll={false}
//       classNames={{
//         content: "p-0",
//       }}
//       offset={0}
//     >
//       <DropdownTrigger>
//         <button className="flex translate-x-2 items-center justify-center rounded-full p-2 text-2xl font-semibold text-white hover:bg-blackLight">
//           <HiDotsHorizontal />
//         </button>
//       </DropdownTrigger>
//       <DropdownMenu
//         itemClasses={{
//           base: "rounded-lg hover:bg-blackLight text-white",
//           title: "text-sm font-semibold flex gap-1.5 items-center",
//         }}
//         classNames={{
//           base: "p-0",
//           list: "bg-black border border-blackLight rounded-xl overflow-hidden p-2",
//         }}
//       >
//         <DropdownItem key="contact-owner" className="text-white" textValue="Contact Owner">
//           <Link href={``} className="flex w-full items-center space-x-2">
//             <p className="mr-4">Contact Owner</p>
//           </Link>
//         </DropdownItem>

//         <DropdownItem key="settings" className="text-white" textValue="Settings">
//           <Link href={``} className="flex w-full items-center space-x-2">
//             <p className="mr-4">Settings</p>
//           </Link>
//         </DropdownItem>

//         <DropdownItem key="report" className="text-danger" textValue="Report">
//           Report Project
//         </DropdownItem>
//       </DropdownMenu>
//     </Dropdown>
//   );
// };
