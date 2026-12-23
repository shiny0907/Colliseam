import type { Metadata } from "next";
import Shell from "./Shell";

export const metadata: Metadata = { title: "Colliseam | Settings" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
