import { Metadata } from "next";

export const metadata: Metadata = {
  title: "SeamAI",
  description: "Colliseam | Enter your AI-powered dashboard.",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}
