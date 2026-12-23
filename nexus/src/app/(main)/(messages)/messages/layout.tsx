import { Suspense } from "react";
import { Metadata } from "next";
import MessagesSidebar from "./components/MessagesLeftPanel";

export const metadata: Metadata = {
  title: "Colliseam | Messages",
};

// Phones show the list at /messages and only the chat inside a chat (the sidebar hides itself there).
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full w-full overflow-hidden bg-black">
      <Suspense fallback={<div className="hidden h-full w-[320px] shrink-0 border-r border-blackLighter md:block lg:w-[360px]" />}>
        <MessagesSidebar />
      </Suspense>
      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">{children}</div>
    </div>
  );
}
