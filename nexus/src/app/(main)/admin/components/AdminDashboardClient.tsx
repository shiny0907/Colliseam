"use client";

import { useState, useEffect } from "react";
import { Card, CardBody } from "@nextui-org/react";
import {
  Users,
  MessageSquare,
  Activity,
  Database,
  Layers,
  Shield,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";

interface Stats {
  totalUsers: number;
  totalProjects: number;
  totalChannels: number;
  activeUsers: number;
  storageUsed: string;
  totalRoles: number;
}

export default function AdminDashboardClient() {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalProjects: 0,
    totalChannels: 0,
    activeUsers: 0,
    storageUsed: "0 MB",
    totalRoles: 0,
  });

  useEffect(() => {
    async function fetchStats() {
      const supabase = createClient();

      try {
        // Fetch users count
        const { count: usersCount } = await supabase
          .from("users")
          .select("*", { count: "exact", head: true });

        // Fetch projects count
        const { count: projectsCount } = await supabase
          .from("projects")
          .select("*", { count: "exact", head: true });

        // Fetch channels count
        const { count: channelsCount } = await supabase
          .from("project_chats")
          .select("*", { count: "exact", head: true });

        setStats({
          totalUsers: usersCount || 0,
          totalProjects: projectsCount || 0,
          totalChannels: channelsCount || 0,
          activeUsers: Math.floor((usersCount || 0) * 0.7), // Example: 70% of total users
          storageUsed: "128 MB", // Example static value
          totalRoles: 4, // Example static value
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      }
    }

    fetchStats();
  }, []);

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "text-blue-500",
    },
    {
      title: "Total Projects",
      value: stats.totalProjects,
      icon: Database,
      color: "text-purple-500",
    },
    {
      title: "Total Channels",
      value: stats.totalChannels,
      icon: MessageSquare,
      color: "text-green-500",
    },
    {
      title: "Active Users",
      value: stats.activeUsers,
      icon: Activity,
      color: "text-yellow-500",
    },
    {
      title: "Storage Used",
      value: stats.storageUsed,
      icon: Database,
      color: "text-pink-500",
    },
    {
      title: "Total Roles",
      value: stats.totalRoles,
      icon: Shield,
      color: "text-indigo-500",
    },
  ];

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400">Overview of your Nexus instance</p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.title}
              className="border-blackLighter bg-black shadow-lg"
            >
              <CardBody>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-400">
                      {stat.title}
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-white">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`rounded-full bg-blackLight p-3 ${stat.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="border-blackLighter bg-black">
          <CardBody>
            <h2 className="mb-4 text-lg font-semibold text-white">
              Recent Activity
            </h2>
            <div className="space-y-4">
              {/* Example activity items */}
              <div className="flex items-center gap-4 rounded-lg border border-blackLighter bg-blackLight p-3">
                <Activity className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm text-white">New user registered</p>
                  <p className="text-xs text-gray-400">2 minutes ago</p>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-lg border border-blackLighter bg-blackLight p-3">
                <MessageSquare className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-sm text-white">New channel created</p>
                  <p className="text-xs text-gray-400">5 minutes ago</p>
                </div>
              </div>
              <div className="flex items-center gap-4 rounded-lg border border-blackLighter bg-blackLight p-3">
                <Shield className="h-5 w-5 text-yellow-500" />
                <div>
                  <p className="text-sm text-white">Role permissions updated</p>
                  <p className="text-xs text-gray-400">10 minutes ago</p>
                </div>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="border-blackLighter bg-black">
          <CardBody>
            <h2 className="mb-4 text-lg font-semibold text-white">Quick Stats</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-blackLighter pb-2">
                <span className="text-sm text-gray-400">Active Projects</span>
                <span className="text-sm font-medium text-white">
                  {stats.totalProjects}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-blackLighter pb-2">
                <span className="text-sm text-gray-400">Total Messages</span>
                <span className="text-sm font-medium text-white">1,234</span>
              </div>
              <div className="flex items-center justify-between border-b border-blackLighter pb-2">
                <span className="text-sm text-gray-400">Storage Usage</span>
                <span className="text-sm font-medium text-white">
                  {stats.storageUsed}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Active Sessions</span>
                <span className="text-sm font-medium text-white">42</span>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
