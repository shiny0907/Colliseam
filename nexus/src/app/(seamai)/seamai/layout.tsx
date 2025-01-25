import { Metadata } from "next";
import AiNavigationSideBar from "./components/AINavigation";

export const metadata: Metadata = {
  title: "Colliseam | SeamAI.",
  description: "Colliseam - Welcome to the SeamAI Dashboard.",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex">
      <AiNavigationSideBar />
      {children}
    </div>
  );
}
