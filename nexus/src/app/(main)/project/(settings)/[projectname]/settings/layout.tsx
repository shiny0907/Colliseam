import { Metadata } from "next";
import SideNav from "@/app/(main)/project/components/SettingsNav";

export const metadata: Metadata = {
  title: "Nexus | Project Settings",
  description:
    "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className=" min-h-screen overflow-x-hidden flex">
        <div className="flex items-center ml-12">
          <SideNav/>
        </div>
        {children}
      </div>
    </>
  );
}
