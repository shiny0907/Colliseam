import { Metadata } from "next";
import CommunitySideNav from "@/app/(main)/community/components/CommunitySideNav";

export const metadata: Metadata = {
  title: "Colliseam | Community",
  description: "See what people are building on Colliseam.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full w-full">
      <div className="min-w-0 flex-1">{children}</div>
      <CommunitySideNav />
    </div>
  );
}
