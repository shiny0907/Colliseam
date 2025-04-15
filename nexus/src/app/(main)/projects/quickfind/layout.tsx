import { Metadata } from "next";
import QuickFindSideNav from "@/app/(main)/projects/quickfind/components/QuickFindSideNav";

export const metadata: Metadata = {
  title: "Colliseam | QuickFind",
  description: "Colliseam - A place where developers and designers unite. Find your next collaborator using QuickFind.",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full">
      {/* <div className="top-0"> */}
      <QuickFindSideNav />
      {/* </div> */}
      <div className="flex-grow overflow-x-hidden">{children}</div>
    </div>
  );
}
