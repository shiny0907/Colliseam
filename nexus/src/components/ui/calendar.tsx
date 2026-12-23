"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-2", className)}
      classNames={{
        // Design system look: round days, blue selected day, a ring on today
        months: "flex flex-col sm:flex-row gap-4",
        month: "flex flex-col gap-3",
        caption: "relative flex h-8 items-center justify-center",
        caption_label: "text-sm font-semibold text-white",
        nav: "flex items-center",
        nav_button: "inline-flex size-8 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-blackLight hover:text-white",
        nav_button_previous: "absolute left-0",
        nav_button_next: "absolute right-0",
        table: "w-full border-collapse",
        head_row: "flex",
        head_cell: "w-9 pb-1 text-[11px] font-semibold uppercase text-white/40",
        row: "mt-0.5 flex w-full",
        cell: "relative size-9 p-0 text-center text-sm focus-within:relative focus-within:z-20",
        day: "inline-flex size-9 items-center justify-center rounded-full text-sm font-medium text-white/85 transition-colors hover:bg-blackLight hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
        day_range_end: "day-range-end",
        day_selected: "!bg-primary !text-white hover:!bg-primaryHover",
        day_today: "ring-1 ring-inset ring-white/30 text-white",
        day_outside: "day-outside !text-white/25",
        day_disabled: "text-white/25 opacity-50",
        day_range_middle: "aria-selected:bg-blackLight aria-selected:text-white",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: ({ className, ...props }) => <ChevronLeft className={cn("h-4 w-4", className)} {...props} />,
        IconRight: ({ className, ...props }) => <ChevronRight className={cn("h-4 w-4", className)} {...props} />,
      }}
      {...props}
    />
  );
}
Calendar.displayName = "Calendar";

export { Calendar };