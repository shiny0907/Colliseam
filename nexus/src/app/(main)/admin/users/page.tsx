import { Metadata } from "next";
import UsersClient from "./components/UsersClient";

export const metadata: Metadata = {
  title: "User Management | Admin",
  description: "Manage users and their roles",
};

export default function UsersPage() {
  return <UsersClient />;
}
