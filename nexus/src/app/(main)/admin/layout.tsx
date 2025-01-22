import { Metadata } from "next";
import AdminNavigation from "@/app/(main)/admin/components/AdminNavigation";

export const metadata: Metadata = {
  title: "Admin Dashboard | Nexus",
  description: "Nexus Admin Dashboard",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen w-full bg-black">
      <AdminNavigation />
      <main className="scrollbar-thin w-[calc(100%-16rem)] flex-shrink-0 overflow-auto">{children}</main>
    </div>
  );
}
