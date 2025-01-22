import type { Metadata } from "next";
export const metadata: Metadata = {
  title: "Nexus",
  description:
    "Nexus | This page is where you can find tools to help you with your coding journey. From coding tips to tools to help you with your coding journey to designing tools to help you with your design journey, you can find them all here.",
};

export default function AIToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full">
      <main className="w-full text-white">{children}</main>
    </div>
  );
}
