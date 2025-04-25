import { Metadata } from "next";
import MessagesSidebar from "./components/MessagesLeftPanel";

export const metadata: Metadata = {
  title: "Colliseam | Messages",
  // description:
  //   "Colliseam | Messages",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full w-full overflow-y-hidden">
      <MessagesSidebar />
      <div className="flex-grow overflow-y-hidden">{children}</div>
    </div>
  );
}
