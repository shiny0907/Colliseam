import type { Metadata } from "next";
import Shell from "./Shell";

export async function generateMetadata({ params }: { params: Promise<{ projectname: string }> }): Promise<Metadata> {
  return { title: `Colliseam | ${decodeURIComponent((await params).projectname)} settings` };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
