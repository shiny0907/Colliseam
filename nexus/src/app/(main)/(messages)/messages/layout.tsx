import { Metadata } from "next";
import MessagesSidebar from "./components/MessagesLeftPanel";

export const metadata: Metadata = {
  title: "Colliseam | Messages",
  // description:
  //   "Colliseam | Messages",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full w-full">
      <MessagesSidebar />
      <div className="flex-grow">{children}</div>
    </div>
  );
}
