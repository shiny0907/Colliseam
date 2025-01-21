import { Metadata } from "next";
import AdminDashboardClient from "./components/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Admin Dashboard | Nexus",
  description: "Overview of your Nexus instance",
};

export default function AdminDashboardPage() {
  return <AdminDashboardClient />;
}
