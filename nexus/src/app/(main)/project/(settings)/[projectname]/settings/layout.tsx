import { Metadata } from "next";
import SettingsNav from "@/app/(main)/project/components/SettingsNav";

export const metadata: Metadata = {
  title: "Nexus | Project Settings",
  description:
    "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className=" flex w-full">
        <div className="flex items-center fixed">
          <SettingsNav/>
        </div>
        {children}
      </div>
    </>
  );
}
