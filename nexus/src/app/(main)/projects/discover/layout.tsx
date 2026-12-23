import { Metadata } from "next";
import ExploreNav from "@/app/(main)/projects/discover/components/ExploreNav";

export const metadata: Metadata = {
  title: "Colliseam | Explore",
  description: "Colliseam - A place where developers and designers unite. Find your next collaborator.",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full w-full flex-col text-white">
      <ExploreNav />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
