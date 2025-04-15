import { Metadata } from "next";
import CommunitySideNav from "@/app/(main)/community/components/CommunitySideNav";

export const metadata: Metadata = {
  title: "Colliseam | Community",
  description: "",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full w-full">
      <div className="scrollbar-thin flex-grow overflow-x-hidden">{children}</div>
      <CommunitySideNav />
    </div>
  );
}
