"use client";
import { useEffect, useState, useCallback } from "react";
import { usePathname } from "next/navigation";
import Chip from "@/app/(main)/project/components/Chip";

import { Table, TableHeader, TableBody, TableColumn, TableRow, TableCell } from "@heroui/react";
import { formatDateTime } from "@/lib/api/time";

const getColumns = (isProject: boolean) => {
  const baseColumns = [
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

  // Only add project column when NOT in a project view
  if (!isProject) {
    return [
      {
        label: "PROJECT",
        key: "project",
        width: 25,
      },
      ...baseColumns,
    ];
  }

  return baseColumns;
};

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

export default function TaskTable({ tasks, isProject = false }: { tasks?: typeof Tasks; isProject?: boolean }) {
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
          return <h1 className="whitespace-nowrap text-sm font-semibold text-white">{isProject ? projectname : cellValue}</h1>;
        case "name":
          return <h1 className="whitespace-nowrap text-sm font-semibold text-white">{cellValue}</h1>;
        case "time":
          const formattedTime = formatDateTime(cellValue);
          return (
            <div className="flex w-max items-center justify-center space-x-2 rounded-full bg-blackLight px-3 py-2 text-center">
              <span className="text-xs font-medium text-white">{typeof formattedTime === "string" ? formattedTime : formattedTime.dayTime}</span>
              {typeof formattedTime !== "string" && formattedTime.date && (
                <span className="text-xs font-medium text-white">{formattedTime.date}</span>
              )}
            </div>
          );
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
      <TableHeader columns={getColumns(isProject)}>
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
            <TableCell colSpan={getColumns(isProject).length} className="h-fit p-0">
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
