import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Colliseam | Search",
  description: "Search Colliseam for tags, people, projects and posts.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
