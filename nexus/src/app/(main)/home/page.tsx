import { Metadata } from "next";
import HomeDashboard from "@/app/(main)/home/home_choices/HomeDashboard";

export const metadata: Metadata = {
  title: "Colliseam",
  description: "Colliseam | Home",
};

export default function Home() {
  return (
    // <div className="h-full w-full">
    <HomeDashboard />
    // </div>
  );
}
