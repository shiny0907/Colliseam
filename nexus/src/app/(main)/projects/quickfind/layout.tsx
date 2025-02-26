import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Colliseam | Accounts",
  description: "Colliseam - A place where developers and designers unite. Find your next collaborator using QuickFind.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}
