import { createClient } from "@/utils/supabase/server";
import AiNavigationSideBarClient from "./AINavigationClient";
import { Home, BarChart2, Settings, Users, Folder } from "lucide-react";

export default async function AiNavigationSideBar() {
  const staticLinks = [
    {
      name: "Home",
      url: "dashboard",
      icon: Home,
    },
  ];
  return <AiNavigationSideBarClient />;
}
