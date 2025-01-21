"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Layers,
  Users,
  Settings,
  Shield,
  Bell,
  Database,
  Activity,
} from "lucide-react";

const navigationItems = [
  {
    name: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    name: "Channel Types",
    href: "/admin/channel-types",
    icon: Layers,
  },
  {
    name: "Users",
    href: "/admin/users",
    icon: Users,
  },
  {
    name: "Roles & Permissions",
    href: "/admin/roles",
    icon: Shield,
  },
  {
    name: "Notifications",
    href: "/admin/notifications",
    icon: Bell,
  },
  {
    name: "Database",
    href: "/admin/database",
    icon: Database,
  },
  {
    name: "Activity Logs",
    href: "/admin/logs",
    icon: Activity,
  },
  {
    name: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

export default function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav className="flex-none h-full w-64 flex-col border-r border-blackLighter bg-black">
      <div className="border-b border-blackLighter p-4">
        <h1 className="text-xl font-bold text-white">Admin Dashboard</h1>
      </div>

      <div className="flex-1 space-y-1 p-4">
        {navigationItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-white"
                  : "text-gray-400 hover:bg-blackLight hover:text-white"
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </div>

      <div className="border-t border-blackLighter p-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-white"
        >
          ← Back to App
        </Link>
      </div>
    </nav>
  );
}
