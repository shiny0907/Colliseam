import { Metadata } from "next";
import ActiveMessages from "@/app/(main)/(messages)/messages/components/activeMessages";

export const metadata: Metadata = {
  title: "Nexus | Project Settings",
  description:
    "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full h-full">
      <ActiveMessages />
      <div className="flex-grow">{children}</div>
    </div>
  );
}
