import Link from "next/link";
import { Home, BarChart2, Settings, Users, Folder } from "lucide-react";
import NavItem from "../navigation/NavItem";

export function Sidebar() {
  return (
    <div className="flex h-screen w-64 flex-col bg-blackLight">
      <div className="flex h-16 items-center justify-center border-b border-blackLighter">
        <h1 className="text-2xl font-bold text-primary">SeamAI</h1>
      </div>
      <nav className="flex-1 space-y-2 p-4">
        <NavItem href="/seamai/dashboard" icon={Home}>
          Dashboard
        </NavItem>
        <NavItem href="/seamai/projects" icon={Folder}>
          Projects
        </NavItem>
        <NavItem href="/seamai/analytics" icon={BarChart2}>
          Analytics
        </NavItem>
        <NavItem href="/seamai/team" icon={Users}>
          Team
        </NavItem>
        <NavItem href="/seamai/settings" icon={Settings}>
          Settings
        </NavItem>
      </nav>
    </div>
  );
}
