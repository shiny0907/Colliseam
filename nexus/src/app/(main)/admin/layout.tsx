import { Metadata } from "next";
import AdminNavigation from "./components/AdminNavigation";

export const metadata: Metadata = {
  title: "Admin Dashboard | Nexus",
  description: "Nexus Admin Dashboard",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-black">
      <AdminNavigation />
      <main className="overflow-auto">{children}</main>
    </div>
  );
}
