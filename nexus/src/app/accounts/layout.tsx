import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Colliseam | Accounts",
  description: "Colliseam - A place where developers and designers unite. Sign in or create an account to get started.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}
