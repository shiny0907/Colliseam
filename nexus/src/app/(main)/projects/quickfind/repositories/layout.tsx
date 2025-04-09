import { Metadata } from "next";
import QuickFindSideNav from "@/app/(main)/projects/quickfind/components/QuickFindSideNav";
import GithubAppAuthorization from "@/ui/components/auth/GithubAppAuthorization";

export const metadata: Metadata = {
  title: "Colliseam | QuickFind",
  description: "Colliseam - A place where developers and designers unite. Find your next collaborator using QuickFind.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex-1">
      <GithubAppAuthorization>{children}</GithubAppAuthorization>
    </div>
  );
}
