import { Metadata } from "next";
import RolesClient from "./components/RolesClient";

export const metadata: Metadata = {
  title: "Roles & Permissions | Admin",
  description: "Manage roles and permissions",
};

export default function RolesPage() {
  return <RolesClient />;
}
