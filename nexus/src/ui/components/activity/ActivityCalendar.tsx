import { Calendar } from "@/components/ui/calendar";
import { useState } from "react";

export default function ActivityCalendar() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return <Calendar mode="single" selected={date} onSelect={setDate} className="-translate-x-2" />;
}
