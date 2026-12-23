import type { Metadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ projectname: string }> }): Promise<Metadata> {
  return { title: `Colliseam | Requests to join ${decodeURIComponent((await params).projectname)}` };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
